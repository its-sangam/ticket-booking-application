import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { DomainError } from '@/shared/domain/domain-error';

@Catch(DomainError)
export class DomainErrorFilter implements ExceptionFilter {
  catch(error: DomainError, host: ArgumentsHost) {
    const status = { invalid: 422, not_found: 404, conflict: 409 }[error.kind];
    host
      .switchToHttp()
      .getResponse()
      .status(status)
      .json({ statusCode: status, message: error.message });
  }
}
