const net = require('net');

const store = new Map();

function encodeResponse(arg) {
  if (arg === null || arg === undefined) return '$-1\r\n';
  if (typeof arg === 'number') return `:${arg}\r\n`;
  if (arg instanceof Error) return `-ERR ${arg.message}\r\n`;
  if (typeof arg === 'string') {
    if (arg.startsWith('+') || arg.startsWith('-') || arg.startsWith(':')) return arg;
    return `$${Buffer.byteLength(arg)}\r\n${arg}\r\n`;
  }
  if (Array.isArray(arg)) {
    return `*${arg.length}\r\n` + arg.map(encodeResponse).join('');
  }
  return `$${Buffer.byteLength(String(arg))}\r\n${arg}\r\n`;
}

function encodeSimple(str) {
  return `+${str}\r\n`;
}

function encodeError(str) {
  return `-ERR ${str}\r\n`;
}

function encodeInt(n) {
  return `:${n}\r\n`;
}

function encodeBulk(str) {
  if (str === null || str === undefined) return '$-1\r\n';
  const s = String(str);
  return `$${Buffer.byteLength(s)}\r\n${s}\r\n`;
}

function handleCommand(args) {
  const cmd = args[0]?.toUpperCase();

  switch (cmd) {
    case 'PING':
      return encodeSimple('PONG');
    case 'INFO':
      return encodeBulk('# Server\r\nredis_version:7.0.0-mini\r\n');
    case 'SELECT':
      return encodeSimple('OK');
    case 'COMMAND':
      return encodeBulk('');
    case 'GET': {
      const key = args[1];
      const entry = store.get(key);
      if (!entry) return encodeBulk(null);
      if (entry.expiresAt && Date.now() > entry.expiresAt) {
        store.delete(key);
        return encodeBulk(null);
      }
      return encodeBulk(entry.value);
    }
    case 'SET': {
      const key = args[1];
      const value = args[2];
      let expiresAt = null;
      for (let i = 3; i < args.length; i++) {
        if (args[i]?.toUpperCase() === 'EX' && args[i + 1]) {
          expiresAt = Date.now() + parseInt(args[i + 1], 10) * 1000;
          i++;
        }
      }
      store.set(key, { value, expiresAt });
      return encodeSimple('OK');
    }
    case 'DEL': {
      const key = args[1];
      const existed = store.delete(key);
      return encodeInt(existed ? 1 : 0);
    }
    default:
      return encodeError(`unknown command '${cmd}'`);
  }
}

function createParser(onCommand) {
  let buffer = Buffer.alloc(0);
  return (data) => {
    buffer = Buffer.concat([buffer, data]);
    while (true) {
      const result = tryParse(buffer);
      if (!result) break;
      onCommand(result.args);
      buffer = buffer.slice(result.consumed);
    }
  };
}

function tryParse(buffer) {
  if (buffer.length === 0) return null;

  if (buffer[0] === 0x2a) {
    const firstEnd = buffer.indexOf('\r\n');
    if (firstEnd === -1) return null;
    const argCount = parseInt(buffer.slice(1, firstEnd).toString('utf8'), 10);
    if (isNaN(argCount)) return null;

    const args = [];
    let offset = firstEnd + 2;

    for (let i = 0; i < argCount; i++) {
      if (offset >= buffer.length) return null;
      if (buffer[offset] !== 0x24) return null;
      const lenEnd = buffer.indexOf('\r\n', offset);
      if (lenEnd === -1) return null;
      const len = parseInt(buffer.slice(offset + 1, lenEnd).toString('utf8'), 10);
      if (isNaN(len)) return null;
      const dataStart = lenEnd + 2;
      if (dataStart + len + 2 > buffer.length) return null;
      args.push(buffer.slice(dataStart, dataStart + len).toString('utf8'));
      offset = dataStart + len + 2;
    }
    return { args, consumed: offset };
  }

  const lineEnd = buffer.indexOf('\r\n');
  if (lineEnd === -1) return null;
  const line = buffer.slice(0, lineEnd).toString('utf8');
  const args = line.split(/\s+/).filter(Boolean);
  return { args, consumed: lineEnd + 2 };
}

function startMiniRedis(port = process.env.REDIS_PORT || 6379) {
  const server = net.createServer((socket) => {
    const parse = createParser((args) => {
      if (args.length === 0) return;
      const response = handleCommand(args);
      socket.write(response);
    });

    socket.on('data', parse);
    socket.on('error', () => {});
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`Mini Redis server listening on 127.0.0.1:${port}`);
  });

  return server;
}

module.exports = { startMiniRedis };

if (require.main === module) {
  startMiniRedis();
}
