---
paths:
  - "src/**"
---

# Logging

- Only a request to an API of the application, a background run and what runs inside them are
  traced. `RequestLoggingMiddleware` logs every such request with its route, route values, status,
  duration and user, and adds the caller, the user id and the client address, to its span.
- Where the route leaves the operation, its target or the user unnamed, as with MCP or a one-time
  link, the entry also carries the registered name of the operation and the ids, no other argument.
- A background run opens its span through `Spans.Source` once it starts real work, after its
  due check and lock.
- Business code logs only an outcome no request entry shows: the counts of a run, a lockout, a
  skipped run, a change made at startup. Never a log that a request created, changed or deleted an
  entity.
- A step worth timing is a span through `Spans.Source` with its counts as tags, never a stopwatch
  in a log message.
- The span of a database command is named by its operation and tables, without a literal. The span
  of an outgoing request is named by its method, host and path; an address, a key or content in the
  path is masked in the name and in the URL attributes.
- An exception is logged whole, message and stack included; code never puts content or a key into
  its message.
- A log and a span carry identifiers, never content, a key or personal data other than the caller.
  None of them travels in a route value. Never log a request or response body.
