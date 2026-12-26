import axios, { AxiosInstance } from 'axios';
import { ZodObject, ZodRawShape } from 'zod';
import zodToJsonSchema from 'zod-to-json-schema';
import { version } from '../package.json';
import { LinkupPaymentRequiredError, LinkupUnknownError } from './errors';
import {
  ApiConfig,
  FetchParams,
  LinkupFetchResponse,
  LinkupSearchResponse,
  ListResearchParams,
  ListTasksParams,
  PaginatedResearchTasks,
  PaginatedTasks,
  RequestOptions,
  ResearchParams,
  ResearchTask,
  SearchParams,
  StructuredInputSchema,
  Task,
  TaskRequest,
} from './types';
import { refineError } from './utils/refine-error.utils';
import { isZodObject } from './utils/schema.utils';
import type { X402Signer } from './x402/types';

type SanitizedParams = Record<string, string | boolean | string[] | number>;
type QueryParamValue = string | number | boolean;
type QueryParams = Record<string, QueryParamValue | QueryParamValue[] | undefined>;

function mergeHeaders(
  base: Record<string, string>,
  override?: Record<string, string>,
): Record<string, string> {
  if (!override) {
    return base;
  }

  const result: Record<string, string> = { ...base };
  const lowerToKey = new Map<string, string>(
    Object.keys(result).map(key => [key.toLowerCase(), key]),
  );

  for (const [key, value] of Object.entries(override)) {
    const existingKey = lowerToKey.get(key.toLowerCase());
    if (existingKey && existingKey !== key) {
      delete result[existingKey];
    }
    result[key] = value;
    lowerToKey.set(key.toLowerCase(), key);
  }

  return result;
}

export class LinkupClient {
  private readonly USER_AGENT = `Linkup-JS-SDK/${version}`;
  private readonly client: AxiosInstance;
  private readonly timeout?: number;

  constructor(config: ApiConfig) {
    const baseURL = config.baseUrl || 'https://api.linkup.so/v1';
    const headers = mergeHeaders(
      {
        'User-Agent': this.USER_AGENT,
        ...('apiKey' in config ? { Authorization: `Bearer ${config.apiKey}` } : {}),
      },
      config.headers,
    );

    this.client = axios.create({ baseURL, headers });
    this.timeout = config.timeout;

    if ('signer' in config) {
      this.setupX402Interceptor(config.signer);
    }

    this.client.interceptors.response.use(
      response => response,
      error => {
        if (this.timeout !== undefined && axios.isCancel(error)) {
          throw new Error(`Linkup API request timed out after ${this.timeout}ms`);
        }
        if (!error.response || !error.response.data) {
          throw error;
        }
        throw refineError(error.response.data);
      },
    );
  }

  async search<T extends SearchParams>(
    params: T,
    options?: RequestOptions,
  ): Promise<LinkupSearchResponse<T>> {
    return this.post('/search', this.sanitizeSearchParams(params), options).then(
      response => response.data,
    );
  }

  async fetch<T extends FetchParams>(
    params: T,
    options?: RequestOptions,
  ): Promise<LinkupFetchResponse<T>> {
    return this.post('/fetch', this.sanitizeFetchParams(params), options).then(
      response => response.data,
    );
  }

  async research(params: ResearchParams, options?: RequestOptions): Promise<ResearchTask> {
    return this.post('/research', this.sanitizeResearchParams(params), options).then(response =>
      this.normalizeResearchTask(response.data),
    );
  }

  async listResearch(
    params: ListResearchParams = {},
    options?: RequestOptions,
  ): Promise<PaginatedResearchTasks> {
    return this.client
      .get('/research', this.buildRequestConfig(params, options))
      .then(response => ({
        ...response.data,
        data: response.data.data.map((task: unknown) => this.normalizeResearchTask(task)),
      }));
  }

  async getResearch(id: string, options?: RequestOptions): Promise<ResearchTask> {
    return this.get(`/research/${id}`, options).then(response =>
      this.normalizeResearchTask(response.data),
    );
  }

  async createTasks(tasks: TaskRequest[], options?: RequestOptions): Promise<Task[]> {
    return this.post(
      '/tasks',
      tasks.map(task => this.sanitizeTaskRequest(task)),
      options,
    ).then(response => response.data.map((task: unknown) => this.normalizeTask(task)));
  }

  async listTasks(params: ListTasksParams = {}, options?: RequestOptions): Promise<PaginatedTasks> {
    return this.client.get('/tasks', this.buildRequestConfig(params, options)).then(response => ({
      ...response.data,
      data: response.data.data.map((task: unknown) => this.normalizeTask(task)),
    }));
  }

  async getTask(id: string, options?: RequestOptions): Promise<Task> {
    return this.get(`/tasks/${id}`, options).then(response => this.normalizeTask(response.data));
  }

  private setupX402Interceptor(signer: X402Signer): void {
    this.client.interceptors.response.use(
      response => response,
      async error => {
        if (!error.response || error.response.status !== 402 || error.config?._x402Retried) {
          return Promise.reject(error);
        }

        const paymentRequiredHeader = error.response.headers['payment-required'];

        if (!paymentRequiredHeader) {
          return Promise.reject(
            new LinkupPaymentRequiredError('Received 402 but no payment-required header'),
          );
        }

        try {
          const { decodePaymentRequiredHeader, encodePaymentSignatureHeader } = await import(
            '@x402/core/http'
          );

          const paymentRequired = decodePaymentRequiredHeader(paymentRequiredHeader);
          const paymentPayload = await signer.createPaymentPayload(paymentRequired);
          const paymentSignature = encodePaymentSignatureHeader(paymentPayload);

          const originalRequest = error.config;
          originalRequest.headers['payment-signature'] = paymentSignature;
          originalRequest._x402Retried = true;

          return this.client.request(originalRequest);
        } catch (error) {
          return Promise.reject(
            new LinkupPaymentRequiredError(
              `X402 payment failed: ${error instanceof Error ? error.message : error}`,
            ),
          );
        }
      },
    );
  }

  private sanitizeSearchParams<T extends SearchParams>(params: T): SanitizedParams {
    const {
      query,
      depth,
      outputType,
      includeImages,
      includeDomains,
      excludeDomains,
      fromDate,
      toDate,
      maxResults,
      maxTokensPerSnippet,
    } = params;

    const result: SanitizedParams = {
      depth,
      outputType,
      q: query,
      ...(includeImages !== undefined && { includeImages }),
      ...(includeDomains && { includeDomains }),
      ...(excludeDomains && { excludeDomains }),
      ...(fromDate !== undefined && { fromDate: this.serializeDate(fromDate) }),
      ...(toDate !== undefined && { toDate: this.serializeDate(toDate) }),
      ...(maxResults !== undefined && { maxResults }),
      ...(maxTokensPerSnippet !== undefined && { maxTokensPerSnippet }),
    };

    if ('includeInlineCitations' in params && params.includeInlineCitations !== undefined) {
      result.includeInlineCitations = params.includeInlineCitations;
    }

    if ('includeSources' in params && params.includeSources !== undefined) {
      result.includeSources = params.includeSources;
    }

    if ('structuredOutputSchema' in params) {
      result.structuredOutputSchema = this.serializeStructuredOutputSchema(
        params.structuredOutputSchema,
      );
    }

    return result;
  }

  private sanitizeResearchParams(params: ResearchParams): SanitizedParams {
    const {
      query,
      outputType,
      includeDomains,
      excludeDomains,
      fromDate,
      toDate,
      mode,
      reasoningDepth,
    } = params;

    const result: SanitizedParams = {
      outputType,
      q: query,
      ...(includeDomains && { includeDomains }),
      ...(excludeDomains && { excludeDomains }),
      ...(fromDate !== undefined && { fromDate: this.serializeDate(fromDate) }),
      ...(toDate !== undefined && { toDate: this.serializeDate(toDate) }),
      ...(mode !== undefined && { mode }),
      ...(reasoningDepth !== undefined && { reasoningDepth }),
    };

    if ('structuredOutputSchema' in params) {
      result.structuredOutputSchema = this.serializeStructuredOutputSchema(
        params.structuredOutputSchema,
      );
    }

    return result;
  }

  private sanitizeFetchParams(params: FetchParams): SanitizedParams {
    const {
      url,
      mode,
      renderJs,
      includeRawContent,
      includeRawHtml,
      extractImages,
      schema,
      instructions,
    } = params;

    return {
      url,
      ...(mode !== undefined && { mode }),
      ...(renderJs !== undefined && { renderJs }),
      ...(includeRawContent !== undefined && { includeRawContent }),
      ...(includeRawHtml !== undefined && { includeRawHtml }),
      ...(extractImages !== undefined && { extractImages }),
      ...(schema !== undefined && { schema: this.serializeStructuredOutputSchema(schema) }),
      ...(instructions !== undefined && { instructions }),
    };
  }

  private serializeStructuredOutputSchema(schema: StructuredInputSchema): string {
    if (typeof schema === 'string') {
      return schema;
    }

    return JSON.stringify(
      isZodObject(schema) ? zodToJsonSchema(schema as ZodObject<ZodRawShape>) : schema,
    );
  }

  private serializeDate(value: Date | string): string {
    return value instanceof Date ? value.toISOString().slice(0, 10) : value;
  }

  private sanitizeTaskRequest(task: TaskRequest): {
    input: SanitizedParams | FetchParams;
    type: string;
  } {
    switch (task.type) {
      case 'search':
        return {
          input: this.sanitizeSearchParams(task.input),
          type: task.type,
        };
      case 'fetch':
        return {
          input: this.sanitizeFetchParams(task.input),
          type: task.type,
        };
      case 'research':
        return {
          input: this.sanitizeResearchParams(task.input),
          type: task.type,
        };
    }
  }

  private post(url: string, data: unknown, options?: RequestOptions) {
    const config = this.requestConfig(options);
    return config ? this.client.post(url, data, config) : this.client.post(url, data);
  }

  private get(url: string, options?: RequestOptions) {
    const config = this.requestConfig(options);
    return config ? this.client.get(url, config) : this.client.get(url);
  }

  /**
   * Per-request axios config: custom headers, and an abort signal when a
   * timeout is configured. axios' own `timeout` only limits socket idle time
   * in Node, so a response that keeps trickling in would never be cut.
   */
  private requestConfig(options?: RequestOptions) {
    if (!options?.headers && this.timeout === undefined) {
      return undefined;
    }
    return {
      ...(options?.headers && { headers: options.headers }),
      ...(this.timeout !== undefined && { signal: AbortSignal.timeout(this.timeout) }),
    };
  }

  private buildRequestConfig(params: QueryParams, options?: RequestOptions) {
    return {
      ...this.requestConfig(options),
      params,
      paramsSerializer: (rawParams: QueryParams) => this.serializeQueryParams(rawParams),
    };
  }

  private serializeQueryParams(params: QueryParams): string {
    const queryParams = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
      if (value === undefined) {
        continue;
      }

      if (Array.isArray(value)) {
        for (const item of value) {
          queryParams.append(key, String(item));
        }
        continue;
      }

      queryParams.append(key, String(value));
    }

    return queryParams.toString();
  }

  private normalizeResearchTask(task: unknown): ResearchTask {
    return this.normalizeTask(task) as ResearchTask;
  }

  private normalizeTask(task: unknown): Task {
    const normalizedTask = task as {
      input?: Record<string, unknown>;
      type?: string;
    } & Record<string, unknown>;

    switch (normalizedTask.type) {
      case 'search':
        return {
          ...normalizedTask,
          input: this.normalizeSearchLikeInput(normalizedTask.input ?? {}),
        } as Task;
      case 'fetch':
        return normalizedTask as Task;
      case 'research':
        return {
          ...normalizedTask,
          input: this.normalizeSearchLikeInput(normalizedTask.input ?? {}),
        } as Task;
      default:
        throw new LinkupUnknownError(
          `The Linkup API returned an unsupported task type '${String(normalizedTask.type)}'. This SDK supports search, fetch, and research tasks only.`,
        );
    }
  }

  private normalizeSearchLikeInput(input: Record<string, unknown>) {
    const { q, ...rest } = input;

    return {
      ...rest,
      query: q,
    };
  }
}
