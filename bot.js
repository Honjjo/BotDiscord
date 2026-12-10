require('dotenv').config();
const { Client, GatewayIntentBits, SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('./db');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// ID do Servidor (Mura_DUBS)
const GUILD_ID = "1498824173915603000";

client.once('clientReady', async () => {
  console.log(`🤖 Bot ONLINE como ${client.user.tag}!`);

  const commands = [
    new SlashCommandBuilder().setName('trabalhar').setDescription('Trabalhe para ganhar XP (Cooldown: 1 hora)'),
    new SlashCommandBuilder().setName('daily').setDescription('Resgate seu bônus diário de XP'),
    new SlashCommandBuilder().setName('perfil').setDescription('Veja seu cartão de jogador'),
    new SlashCommandBuilder().setName('rank').setDescription('Veja os 5 melhores jogadores do servidor')
  ].map(command => command.toJSON());

  try {
    // Registrando DIRETO no servidor (Aparece na hora!)
    const guild = client.guilds.cache.get(GUILD_ID);
    if (guild) {
      await guild.commands.set(commands);
      console.log(`✅ Comandos registrados instantaneamente no servidor: ${guild.name}`);
    } else {
      console.log('⚠️ ID do servidor não encontrado. Verifique se o bot está no servidor correto.');
    }
  } catch (error) {
    console.error('Erro ao registrar comandos:', error);
  }
});

// XP Passivo por conversar
client.on('messageCreate', (message) => {
  if (message.author.bot) return;
  const avatarUrl = message.author.displayAvatarURL({ extension: 'png' });
  db.adicionarXP(message.author.id, message.author.username, avatarUrl, 5);
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  
  const user = db.getUser(interaction.user.id);
  const agora = Date.now();

  // Cria a conta se não existir
  if (!user) {
    db.adicionarXP(interaction.user.id, interaction.user.username, interaction.user.displayAvatarURL({ extension: 'png' }), 0);
    return interaction.reply({ content: 'Sua conta foi criada! Use o comando novamente.', ephemeral: true });
  }

  // --- COMANDO /TRABALHAR ---
  if (interaction.commandName === 'trabalhar') {
    const tempoCooldown = 60 * 60 * 1000; // 1 hora
    if (agora - user.lastWork < tempoCooldown) {
      const minutos = Math.ceil((tempoCooldown - (agora - user.lastWork)) / 60000);
      return interaction.reply({ content: `⏳ Você está cansado! Descanse mais **${minutos} minutos**.`, ephemeral: true });
    }
    const xpGanho = Math.floor(Math.random() * 41) + 10;
    db.adicionarXP(user.id, user.username, user.avatar, xpGanho);
    db.atualizarCooldown(user.id, 'lastWork', agora);
    return interaction.reply(`💼 Você trabalhou duro e ganhou **${xpGanho} XP**!`);
  }

  // --- COMANDO /DAILY ---
  if (interaction.commandName === 'daily') {
    const tempoCooldown = 24 * 60 * 60 * 1000; // 24 horas
    if (agora - user.lastDaily < tempoCooldown) {
      const horas = Math.ceil((tempoCooldown - (agora - user.lastDaily)) / 3600000);
      return interaction.reply({ content: `⏳ Você já resgatou hoje! Volte em **${horas} horas**.`, ephemeral: true });
    }
    db.adicionarXP(user.id, user.username, user.avatar, 500);
    db.atualizarCooldown(user.id, 'lastDaily', agora);
    return interaction.reply(`🎁 Você resgatou seu bônus diário e ganhou **500 XP**!`);
  }

  // --- COMANDO /PERFIL ---
  if (interaction.commandName === 'perfil') {
    const embed = new EmbedBuilder()
      .setColor('#6a4c93')
      .setTitle(`Perfil de ${user.username}`)
      .setThumbnail(user.avatar)
      .addFields(
        { name: 'Nível', value: `${user.level}`, inline: true },
        { name: 'XP Total', value: `${user.xp}`, inline: true }
      )
      .setFooter({ text: 'Mundo Torajo RPG' });
    return interaction.reply({ embeds: [embed] });
  }

  // --- COMANDO /RANK ---
  if (interaction.commandName === 'rank') {
    const ranking = db.getRanking().slice(0, 5);
    const lista = ranking.map((jogador, index) => 
      `${index + 1}º **${jogador.username}** - Nível ${jogador.level} (${jogador.xp} XP)`
    ).join('\n');

    const embedRank = new EmbedBuilder()
      .setColor('#f5d58a')
      .setTitle('🏆 Top 5 Jogadores')
      .setDescription(lista || 'Ninguém no ranking ainda.')
      .setFooter({ text: 'Mundo Torajo RPG' });

    return interaction.reply({ embeds: [embedRank] });
  }
});

// No final do bot.js, mude para:
client.login("SEU_TOKEN_AQUI");
