/** biome-ignore-all lint/complexity/noBannedTypes: needed for conditional props */
import { ZodObject, ZodRawShape } from 'zod';
import type { X402Signer } from './x402/types';

export type SearchDepth = 'flash' | 'fast' | 'standard' | 'deep';
export type FetchMode = 'standard' | 'pro';
export type ResearchMode = 'answer' | 'auto' | 'investigate' | 'research';
export type ResearchReasoningDepth = 'S' | 'M' | 'L' | 'XL';
export type TaskStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type TaskType = 'search' | 'fetch' | 'research';
export type SortDirection = 'asc' | 'desc';
export type TaskSortBy = 'createdAt' | 'updatedAt';

export type RequestOptions = {
  headers?: Record<string, string>;
};

export type ApiKeyConfig = {
  apiKey: string;
  baseUrl?: string;
  headers?: Record<string, string>;
  /**
   * Maximum time in milliseconds for each request, response body included.
   * Unset by default (no limit).
   */
  timeout?: number;
};

export type X402Config = {
  signer: X402Signer;
  baseUrl?: string;
  headers?: Record<string, string>;
  /**
   * Maximum time in milliseconds for each request, response body included.
   * Unset by default (no limit).
   */
  timeout?: number;
};

export type ApiConfig = ApiKeyConfig | X402Config;

export type Structured = Record<string, unknown>;

export type StructuredInputSchema =
  | (Structured & { type: 'object' })
  | string
  | ZodObject<ZodRawShape>;

export type FetchImage = {
  alt: string;
  url: string;
};
export type StructuredWithSources = {
  data: Structured;
  sources: StructuredSource[];
};

export type StructuredSource = TextSearchResult | ImageSearchResult;

type BaseSearchRequestParams = {
  query: string;
  includeDomains?: string[];
  excludeDomains?: string[];
  fromDate?: Date | string;
  toDate?: Date | string;
};

export type SearchParams = BaseSearchRequestParams & {
  includeImages?: boolean;
  depth: SearchDepth;
  maxResults?: number;
  maxTokensPerSnippet?: number;
} & (
    | {
        outputType: 'searchResults';
      }
    | {
        outputType: 'sourcedAnswer';
        includeInlineCitations?: boolean;
      }
    | {
        outputType: 'structured';
        includeSources?: boolean;
        structuredOutputSchema: StructuredInputSchema;
      }
  );

export type LinkupSearchResponse<T> = T extends { outputType: 'structured' }
  ? T extends { includeSources: true }
    ? StructuredWithSources
    : T extends { includeSources?: false | undefined }
      ? Structured
      : Structured | StructuredWithSources
  : T extends { outputType: 'sourcedAnswer' }
    ? SourcedAnswer
    : SearchResults;

export type SearchResults = {
  results: (TextSearchResult | ImageSearchResult)[];
};

export type TextSearchResult = {
  type: 'text';
  name: string;
  url: string;
  content: string;
  favicon: string;
  publishedAt?: string;
};

export type ImageSearchResult = {
  type: 'image';
  name: string;
  url: string;
};

export type SourcedAnswer = {
  answer: string;
  sources: Source[];
};

export type Source = {
  name: string;
  url: string;
  snippet: string;
  favicon: string;
  publishedAt?: string;
};

export type LinkupApiError = {
  statusCode: number;
  error: {
    code: string;
    message: string;
    details: {
      field: string;
      message: string;
    }[];
  };
};

type BaseFetchParams = {
  url: string;
  mode?: FetchMode;
  renderJs?: boolean;
  includeRawContent?: boolean;
  /** @deprecated Use includeRawContent instead. */
  includeRawHtml?: boolean;
  extractImages?: boolean;
};

export type FetchParams = BaseFetchParams &
  (
    | {
        schema: StructuredInputSchema;
        instructions?: string;
      }
    | {
        schema?: never;
        instructions?: never;
      }
  );

export type LinkupFetchResponse<T extends FetchParams = FetchParams> = {
  contentType?: string;
  data?: Structured;
  favicon: string;
  markdown: string;
} & ConditionalProp<T['includeRawContent'], { rawContent?: string }> &
  ConditionalProp<T['includeRawHtml'], { rawHtml?: string }> &
  ConditionalProp<T['extractImages'], { images?: FetchImage[] }>;

export type ResearchParams = BaseSearchRequestParams &
  (
    | {
        outputType: 'sourcedAnswer';
      }
    | {
        outputType: 'structured';
        structuredOutputSchema: StructuredInputSchema;
      }
  ) & {
    mode?: ResearchMode;
    reasoningDepth?: ResearchReasoningDepth;
  };

export type ResearchResult = SourcedAnswer | Structured;

type BaseTaskInput = {
  query: string;
  excludeDomains?: string[];
  fromDate?: string;
  includeDomains?: string[];
  structuredOutputSchema?: Structured;
  toDate: string;
};

export type SearchTaskInput = BaseTaskInput & {
  includeImages: boolean;
  includeInlineCitations: boolean;
  includeSources: boolean;
  maxResults?: number;
  maxTokensPerSnippet?: number;
  depth: SearchDepth;
} & (
    | {
        outputType: 'searchResults';
      }
    | {
        outputType: 'sourcedAnswer';
      }
    | {
        outputType: 'structured';
        structuredOutputSchema: Structured;
      }
  );

export type ResearchTaskInput = BaseTaskInput & {
  mode: ResearchMode;
  reasoningDepth: ResearchReasoningDepth;
} & (
    | {
        outputType: 'sourcedAnswer';
      }
    | {
        outputType: 'structured';
        structuredOutputSchema: Structured;
      }
  );

export type TaskRequest =
  | { type: 'search'; input: SearchParams }
  | { type: 'fetch'; input: FetchParams }
  | { type: 'research'; input: ResearchParams };

type TaskBase<TType extends TaskType, TInput, TOutput> = {
  createdAt: string;
  error: string | null;
  id: string;
  input: TInput;
  output: TOutput | null;
  status: TaskStatus;
  type: TType;
  updatedAt: string;
};

export type SearchTask = TaskBase<
  'search',
  SearchTaskInput,
  SearchResults | SourcedAnswer | Structured | StructuredWithSources
>;

export type FetchTaskOutput = {
  markdown: string;
  contentType?: string;
  data?: Structured;
  favicon: string;
  images?: FetchImage[];
  rawContent?: string;
  /** @deprecated Use rawContent instead. */
  rawHtml?: string;
};

export type FetchTaskInput = {
  extractImages: boolean;
  includeRawContent: boolean;
  /** @deprecated Use includeRawContent instead. */
  includeRawHtml: boolean;
  instructions?: string;
  mode: FetchMode;
  renderJs: boolean;
  schema?: Structured;
  url: string;
};

export type FetchTask = TaskBase<'fetch', FetchTaskInput, FetchTaskOutput>;

export type ResearchTask = TaskBase<'research', ResearchTaskInput, ResearchResult>;

export type Task = SearchTask | FetchTask | ResearchTask;

export type PaginationMetadata = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type PaginatedResearchTasks = {
  data: ResearchTask[];
  metadata: PaginationMetadata;
};

export type TasksQuota = {
  inFlight: number;
  limit: number;
};

export type PaginatedTasks = {
  data: Task[];
  metadata: PaginationMetadata;
  quota: TasksQuota;
};

export type ListResearchParams = {
  page?: number;
  pageSize?: number;
  sortBy?: TaskSortBy;
  sortDirection?: SortDirection;
};

export type ListTasksParams = ListResearchParams & {
  status?: TaskStatus | TaskStatus[];
  type?: TaskType | TaskType[];
};

type ConditionalProp<Condition, PropType> = Condition extends true ? PropType : {};
