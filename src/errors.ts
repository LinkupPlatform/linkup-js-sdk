export type LinkupErrorDetail = {
  field: string;
  message: string;
};

export abstract class LinkupError extends Error {
  headers?: Record<string, string>;
  status?: number;
}

// Invalid request error, raised when the Linkup API returns a 400 status code.
// It is returned by the Linkup API when the request is invalid, typically when a mandatory
// parameter is missing, or isn't valid (type, structure, etc.).
export class LinkupInvalidRequestError extends LinkupError {
  constructor(message: string) {
    super(message);

    this.name = LinkupInvalidRequestError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupInvalidRequestError);
    }
  }
}

// No result error, raised when the Linkup API returns a 400 status code.
// It is returned by the Linkup API when the search query did not yield any result.
export class LinkupNoResultError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupNoResultError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupNoResultError);
    }
  }
}

// Authentication error, raised when the Linkup API returns a 403 status code.
// It is returned when there is an authentication issue, typically when the API key is not valid.
export class LinkupAuthenticationError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupAuthenticationError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupAuthenticationError);
    }
  }
}

// IP not whitelisted error, raised when the Linkup API returns an IP_NOT_WHITELISTED error.
// It is returned when the request IP is not allowed by the API key's IP whitelist.
export class LinkupIpNotWhitelistedError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupIpNotWhitelistedError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupIpNotWhitelistedError);
    }
  }
}

// Task not found error, raised when the Linkup API returns a 404 status code.
// It is returned when a task or research task does not exist.
export class LinkupTaskNotFoundError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupTaskNotFoundError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupTaskNotFoundError);
    }
  }
}

// Task type not supported error, raised when the Linkup API returns a 403 status code.
// It is returned when a task type is not enabled for the current organization.
export class LinkupTaskTypeNotSupportedError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupTaskTypeNotSupportedError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupTaskTypeNotSupportedError);
    }
  }
}

// Insufficient credit error, raised when the Linkup API returns a 429 status code.
// It is returned when you have run out of credits.
export class LinkupInsufficientCreditError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupInsufficientCreditError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupInsufficientCreditError);
    }
  }
}

// Budget limit exceeded error, raised when the Linkup API returns a 429 status code.
// It is returned when the API key has reached its configured budget limit.
export class LinkupBudgetLimitExceededError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupBudgetLimitExceededError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupBudgetLimitExceededError);
    }
  }
}

// Tasks queue limit exceeded error, raised when the Linkup API returns a 429 status code.
// It is returned when you submit more pending tasks than your organization queue allows.
export class LinkupTasksQueueLimitExceededError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupTasksQueueLimitExceededError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupTasksQueueLimitExceededError);
    }
  }
}

// Too many requests error, raised when the Linkup API returns a 429 status code.
// It is returned when you are sending too many requests at a time.
export class LinkupTooManyRequestsError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupTooManyRequestsError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupTooManyRequestsError);
    }
  }
}

// Request deadline exceeded error, raised when the Linkup API returns a 504 status code.
export class LinkupRequestDeadlineExceededError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupRequestDeadlineExceededError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupRequestDeadlineExceededError);
    }
  }
}

// Unknown error
export class LinkupUnknownError extends LinkupError {
  constructor(message: string) {
    super(message);
    this.name = LinkupUnknownError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupUnknownError);
    }
  }
}

// Fetch error, raised when the Linkup API returns a 400 status code.
// It is returned by the Linkup API when the fetch failed.
export class LinkupFetchError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupFetchError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupFetchError);
    }
  }
}

export class LinkupFetchResponseTooLargeError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupFetchResponseTooLargeError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupFetchResponseTooLargeError);
    }
  }
}

export class LinkupFetchTargetNotFoundError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupFetchTargetNotFoundError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupFetchTargetNotFoundError);
    }
  }
}

export class LinkupFetchTargetUnreachableError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupFetchTargetUnreachableError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupFetchTargetUnreachableError);
    }
  }
}

export class LinkupFetchUnsupportedContentTypeError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupFetchUnsupportedContentTypeError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupFetchUnsupportedContentTypeError);
    }
  }
}

// Payment required error, raised when x402 payment signing fails or the 402 persists after retry.
export class LinkupPaymentRequiredError extends LinkupError {
  constructor(message?: string) {
    super(message);
    this.name = LinkupPaymentRequiredError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, LinkupPaymentRequiredError);
    }
  }
}

// Backward-compatible alias for older platform deployments.
export class FetchUrlIsFileError extends LinkupFetchUnsupportedContentTypeError {
  constructor(message?: string) {
    super(message);
    this.name = FetchUrlIsFileError.name;

    if ('captureStackTrace' in Error) {
      Error.captureStackTrace(this, FetchUrlIsFileError);
    }
  }
}
