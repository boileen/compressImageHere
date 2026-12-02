export class UnsupportedFileError extends Error {
  constructor(message = 'This file type is not supported for this operation.') {
    super(message)
    this.name = 'UnsupportedFileError'
  }
}

export class DecodeError extends Error {
  constructor(message = 'The image could not be decoded in this browser.') {
    super(message)
    this.name = 'DecodeError'
  }
}

export class TargetUnreachableError extends Error {
  constructor(message = 'The target size could not be reached.') {
    super(message)
    this.name = 'TargetUnreachableError'
  }
}

export class ZeroByteOutputError extends Error {
  constructor(message = 'The encoder returned an empty file.') {
    super(message)
    this.name = 'ZeroByteOutputError'
  }
}
