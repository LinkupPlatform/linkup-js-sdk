import type { AxiosResponse } from 'axios';
import type { LinkupRawResponse } from './types';
import { normalizeHeaders } from './utils/headers.utils';

export class LinkupPromise<T> extends Promise<T> {
  private parsedPromise?: Promise<T>;

  constructor(
    private readonly responsePromise: Promise<AxiosResponse>,
    private readonly parse: (data: unknown) => T = data => data as T,
  ) {
    // Base Promise resolves immediately; then/catch/finally delegate lazily to
    // responsePromise so calling .withResponse() doesn't trigger an unhandled
    // rejection on the base promise.
    super(resolve => {
      resolve(undefined as T);
    });
  }

  private parseResponse(): Promise<T> {
    if (!this.parsedPromise) {
      this.parsedPromise = this.responsePromise.then(res => this.parse(res.data));
    }
    return this.parsedPromise;
  }

  async withResponse(): Promise<LinkupRawResponse<T>> {
    const response = await this.responsePromise;
    return {
      data: this.parse(response.data),
      headers: normalizeHeaders(response.headers),
      status: response.status,
    };
  }

  // biome-ignore lint/suspicious/noThenProperty: LinkupPromise extends Promise and delegates then lazily
  override then<TResult1 = T, TResult2 = never>(
    onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | null,
    // biome-ignore lint/suspicious/noExplicitAny: matches native Promise.prototype.then signature
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return this.parseResponse().then(onfulfilled, onrejected);
  }

  override catch<TResult = never>(
    // biome-ignore lint/suspicious/noExplicitAny: matches native Promise.prototype.catch signature
    onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | null,
  ): Promise<T | TResult> {
    return this.parseResponse().catch(onrejected);
  }

  override finally(onfinally?: (() => void) | null): Promise<T> {
    return this.parseResponse().finally(onfinally);
  }
}
