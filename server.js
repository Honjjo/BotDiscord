require('dotenv').config();
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const DiscordStrategy = require('passport-discord').Strategy;
const path = require('path');
const db = require('./db');

const app = express();
const CLIENT_ID = "SEU_CLIENT_ID_AQUI";
const CLIENT_SECRET = "SEU_CLIENT_SECRET_AQUI";
const SESSION_SECRET = "SEU_SESSION_SECRET_AQUI";
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
}));
app.use(passport.initialize());
app.use(passport.session());
app.use(express.static(path.join(__dirname, 'public')));

passport.use(new DiscordStrategy({
    clientID: CLIENT_ID,
    clientSecret: CLIENT_SECRET,
    callbackURL: 'http://localhost:3000/auth/discord/callback',
    scope: ['identify']
  },
  function(accessToken, refreshToken, profile, done) {
    const user = db.getUser(profile.id);
    if (!user) {
      db.adicionarXP(profile.id, profile.username, `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png`, 0);
    }
    return done(null, profile);
  }
));

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

app.get('/auth/discord', passport.authenticate('discord'));

app.get('/auth/discord/callback', 
  passport.authenticate('discord', { failureRedirect: '/' }),
  (req, res) => res.redirect('/')
);

app.get('/api/logout', (req, res) => {
  req.logout(() => res.redirect('/'));
});

app.get('/api/user', (req, res) => {
  if (req.isAuthenticated()) {
    const dbUser = db.getUser(req.user.id);
    res.json({ logado: true, user: dbUser });
  } else {
    res.json({ logado: false });
  }
});

app.get('/api/ranking', (req, res) => {
  res.json(db.getRanking());
});

app.listen(3000, () => console.log('🚀 Servidor rodando em http://localhost:3000'));