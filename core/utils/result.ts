/**
 * Result type for functional error handling
 */

export type Result<T, E = Error> = Success<T> | Failure<E>;

export class Success<T> {
    readonly ok = true;
    constructor(public readonly value: T) { }
}

export class Failure<E = Error> {
    readonly ok = false;
    constructor(public readonly error: E) { }
}

export function success<T>(value: T): Success<T> {
    return new Success(value);
}

export function failure<E = Error>(error: E): Failure<E> {
    return new Failure(error);
}

export function isSuccess<T, E>(result: Result<T, E>): result is Success<T> {
    return result.ok;
}

export function isFailure<T, E>(result: Result<T, E>): result is Failure<E> {
    return !result.ok;
}
