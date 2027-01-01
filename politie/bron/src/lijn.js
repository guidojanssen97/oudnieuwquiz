// Verbinding via openbare MQTT-servers. We praten met allemaal tegelijk: valt er één uit, dan merkt niemand dat.
import mqtt from 'mqtt';
export const SERVERS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
const DAG = 86400;
export class Lijn {
  constructor(servers, topic, bij, status) {
    this.topic = topic; this.gezien = new Set(); this.status = status; this.open = 0;
    this.c = servers.map((u) => {
      const c = mqtt.connect(u, { clientId: 'pc' + Math.random().toString(36).slice(2, 14), protocolVersion: 5, keepalive: 30, reconnectPeriod: 3000 + Math.random() * 3000, connectTimeout: 12000, clean: true, queueQoSZero: false, resubscribe: false });
      c.on('connect', () => c.subscribe(topic + '/#', { qos: 1 }, (e) => { c.klaar = !e; this.meld(!e); }));
      c.on('close', () => { c.klaar = false; this.meld(); }); c.on('error', () => {});
      c.on('message', (t, m) => {
        const s = m.toString(); if (!s || s.length > 120000) return;
        const sl = s.slice(0, 48); if (this.gezien.has(sl)) return; this.gezien.add(sl);
        if (this.gezien.size > 4000) for (const k of this.gezien) { this.gezien.delete(k); if (this.gezien.size < 3000) break; }
        bij(t.slice(topic.length + 1), s);
      });
      return c;
    });
  }
  get klaar() { return this.c.filter((c) => c.connected && c.klaar).length; }
  meld(nieuw) { this.status?.(this.klaar, !!nieuw); }
  stuur(t, s, bewaar) {
    for (const c of this.c) if (c.connected) c.publish(this.topic + '/' + t, s, bewaar ? { qos: 1, retain: true, properties: { messageExpiryInterval: DAG } } : { qos: 0 }, () => {});
  }
  wakker() { for (const c of this.c) if (!c.connected && !c.reconnecting) try { c.reconnect(); } catch {} }
  stop() { for (const c of this.c) c.end(true); }
}
