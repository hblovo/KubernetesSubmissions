const { connect, JSONCodec } = require('nats');

async function run() {
  const nc = await connect({ servers: process.env.NATS_URL, maxReconnectAttempts: -1 });
  const codec = JSONCodec();
  const sub = nc.subscribe('todo.*', { queue: 'broadcaster' });
  await nc.flush();
  console.log('Subscribed');
  for await (const msg of sub) {
    try {
      const todo = codec.decode(msg.data);
      const message = msg.subject + ' #' + todo.id + ': ' + todo.content + ' (done=' + todo.done + ')';
      if (!process.env.WEBHOOK_URL) {
        console.log(message);
        continue;
      }
      const response = await fetch(process.env.WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: 'bot', message }),
        signal: AbortSignal.timeout(5000)
      });
      await response.body?.cancel();
      if (!response.ok) throw new Error('HTTP ' + response.status);
      console.log('Sent', msg.subject, todo.id);
    } catch (err) {
      console.error('Notification failed:', err.message);
    }
  }
  process.exitCode = 1;
}
run().catch(err => { console.error(err.message); process.exitCode = 1; });
