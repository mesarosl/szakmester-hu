// Read-only browser inspection/capture helper. Not shipped to the website.
async function connect(port = 9223) {
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const tab = tabs.find(t => t.type === 'page');
  if (!tab) throw Error('No browser page');
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let sequence = 0;
  const pending = new Map();
  socket.addEventListener('message', event => {
    const response = JSON.parse(event.data);
    const promise = pending.get(response.id);
    if (!promise) return;
    pending.delete(response.id);
    clearTimeout(promise.timeout);
    response.error ? promise.reject(Error(response.error.message)) : promise.resolve(response.result);
  });
  function send(method, params = {}) {
    const id = ++sequence;
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => { pending.delete(id); reject(Error(`Browser timeout: ${method}`)); }, 45000);
      pending.set(id, { resolve, reject, timeout });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async function evaluate(expression) {
    const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw Error('Browser evaluation failed');
    return result.result.value;
  }
  return { send, evaluate, close: () => socket.close() };
}
module.exports = { connect };
