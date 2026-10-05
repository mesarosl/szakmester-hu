// Node DNS APIs put code directly on Error; fetch wraps it in Error.cause.
function isDnsUnavailable(error) {
  return [error?.code, error?.cause?.code].some(code => code === "ENOTFOUND" || code === "EAI_AGAIN");
}
module.exports = { isDnsUnavailable };
