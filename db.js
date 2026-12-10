const sqlite3 = require('better-sqlite3');
const db = new sqlite3('rpg.db');

db.prepare(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id TEXT PRIMARY KEY,
    username TEXT,
    avatar TEXT,
    xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    lastWork INTEGER DEFAULT 0,
    lastDaily INTEGER DEFAULT 0
  )
`).run();

module.exports = {
  adicionarXP: (id, username, avatar, quantidade) => {
    const user = db.prepare('SELECT * FROM usuarios WHERE id = ?').get(id);
    if (user) {
      const novoXP = user.xp + quantidade;
      const novoLevel = Math.floor(novoXP / 100) + 1; // Nível a cada 100 XP
      db.prepare('UPDATE usuarios SET xp = ?, level = ?, username = ?, avatar = ? WHERE id = ?')
        .run(novoXP, novoLevel, username, avatar, id);
    } else {
      db.prepare('INSERT INTO usuarios (id, username, avatar, xp) VALUES (?, ?, ?, ?)')
        .run(id, username, avatar, quantidade);
    }
  },
  getRanking: () => {
    return db.prepare('SELECT * FROM usuarios ORDER BY xp DESC LIMIT 10').all();
  },
  getUser: (id) => {
    return db.prepare('SELECT * FROM usuarios WHERE id = ?').get(id);
  },
  atualizarCooldown: (id, campo, tempo) => {
    db.prepare(`UPDATE usuarios SET ${campo} = ? WHERE id = ?`).run(tempo, id);
  }
};