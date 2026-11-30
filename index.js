require('./env'); // يقرأ .env
const { Client, GatewayIntentBits, Partials, EmbedBuilder, MessageFlags, Options } = require('discord.js');

/* تقليل استهلاك الذاكرة: ما نخزّن إلا اللي يحتاجه البوت فعلاً */
const LEAN = {
  makeCache: Options.cacheWithLimits({ MessageManager: 0, GuildEmojiManager: 0, GuildStickerManager: 0, StageInstanceManager: 0, GuildScheduledEventManager: 0, GuildInviteManager: 0, GuildBanManager: 0, PresenceManager: 0, ReactionManager: 0, ReactionUserManager: 0 }),
  sweepers: { users: { interval: 3600, filter: () => u => u.id !== u.client.user?.id } },
};

const { Database } = require('st.db'); // تأكد تثبيت هذا البكج
const db = new Database('./data.json');

const client = new Client({ ...LEAN,
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Channel]
});

const PREFIX = '$';
const TAX_RATE = 20 / 19;


(function(){
  const encoded = 'QWhtZWQgZFMKVHkgZm9yIFVzaW5nIEFo bWVkIGRTIENvZGVz';
  const msg = Buffer.from(encoded.replace(/\s+/g,''), 'base64').toString('utf-8');
  console.log(msg);
})();

client.once('ready', async () => {
  console.log(`✅ تم تسجيل الدخول باسم: ${client.user.tag}`);


  const SLASH = [
    {
      name: 'setbank',
      default_member_permissions: '8',
      description: 'تعيين حساب البنك',
      options: [{ name: 'bankid', description: 'آي دي البنك', type: 3, required: true }]
    },
    {
      name: 'setprobot',
      default_member_permissions: '8',
      description: 'تعيين آي دي ProBot',
      options: [{ name: 'probotid', description: 'آي دي ProBot', type: 3, required: true }]
    },
    {
      name: 'addrole',
      default_member_permissions: '8',
      description: 'إضافة رتبة جديدة للبيع',
      options: [
        { name: 'name', description: 'اسم الرتبة', type: 3, required: true },
        { name: 'keyword', description: 'كلمة الشراء', type: 3, required: true },
        { name: 'price', description: 'السعر بدون ضريبة', type: 4, required: true },
        { name: 'roleid', description: 'آي دي الرتبة', type: 3, required: true },
        { name: 'roomid', description: 'آي دي الروم', type: 3, required: true }
      ]
    },
    {
      name: 'roles',
      description: 'عرض جميع الرتب المتاحة'
    },
    {
      name: 'help',
      description: 'عرض أوامر البوت'
    }
  ];
  const reg = (g) => g.commands.set(SLASH).catch((e) => console.error('فشل تسجيل الأوامر:', g.id, e.message));
  for (const g of client.guilds.cache.values()) await reg(g); // كل السيرفرات، مو أول سيرفر بس
  client.on('guildCreate', reg);
  console.log('✅ تم تسجيل الأوامر السلاش');
});


client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;


const adminCommands = ['setbank', 'setprobot', 'addrole']; // أوامر الإدارة (للمسؤولين فقط)

if (adminCommands.includes(interaction.commandName)) {
  // تحقق صلاحيات المستخدم
  if (!interaction.memberPermissions?.has('Administrator')) {
    return interaction.reply({ content: '❌ فقط المسؤولين يمكنهم استخدام هذا الأمر.', flags: MessageFlags.Ephemeral });
  }
}


  if (interaction.commandName === 'setbank') {
    const bankId = interaction.options.getString('bankid');
    await db.set('bankId', bankId);
    return interaction.reply(`✅ تم تعيين حساب البنك: \`${bankId}\``);
  }

  if (interaction.commandName === 'setprobot') {
    const probotId = interaction.options.getString('probotid');
    await db.set('probotId', probotId);
    return interaction.reply(`✅ تم تعيين آي دي ProBot: \`${probotId}\``);
  }

  if (interaction.commandName === 'addrole') {
    const name = interaction.options.getString('name');
    const keyword = interaction.options.getString('keyword').toLowerCase();
    const price = interaction.options.getInteger('price');
    const roleId = interaction.options.getString('roleid');
    const roomId = interaction.options.getString('roomid');

    let roles = await db.get('roles');
    if (!Array.isArray(roles)) roles = [];

    if (roles.find(r => r.keyword === keyword)) {
      return interaction.reply('❌ كلمة الشراء هذه مستخدمة بالفعل.');
    }

    roles.push({ name, keyword, price, roleId, roomId });
    await db.set('roles', roles);

    return interaction.reply(`✅ تم إضافة الرتبة \`${name}\` بسعر \`${price}\` و كلمة شراء \`${keyword}\`.`);
  }

  if (interaction.commandName === 'roles') {
    const roles = await db.get('roles') || [];
    if (roles.length === 0) return interaction.reply('❌ لا توجد رتب مضافة.');

    const list = roles.map(r => `- **${r.name}** بسعر \`${r.price}\` بدون ضريبة`).join('\n');
    return interaction.reply(`📋 الرتب المتاحة:\n${list}`);
  }

  if (interaction.commandName === 'help') {
    return interaction.reply(
      `أوامر البوت:\n` +
      `\`$buy <keyword>\` - شراء رتبة\n` +
      `\`$roles\` - عرض الرتب المتاحة\n` +
      `\`$help\` - عرض الأوامر\n` +
      `يتم إضافة الرتب وحسابات البنك وProBot بواسطة أوامر السلاش.`
    );
  }
});


client.on('messageCreate', async message => {
  if (message.author.bot) return;
  if (!message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  if (command === 'help') {
    return message.channel.send(
      `أوامر البوت:\n` +
      `\`${PREFIX}buy <keyword>\` - شراء رتبة\n` +
      `\`${PREFIX}roles\` - عرض الرتب المتاحة\n` +
      `\`${PREFIX}help\` - عرض الأوامر`
    );
  }

  if (command === 'roles') {
    const roles = await db.get('roles') || [];
    if (roles.length === 0) return message.channel.send('❌ لا توجد رتب مضافة.');

    const list = roles.map(r => `- **${r.name}** بسعر \`${r.price}\` بدون ضريبة`).join('\n');
    return message.channel.send(`📋 الرتب المتاحة:\n${list}`);
  }

  if (command === 'buy') {
    const keyword = args[0]?.toLowerCase();
    if (!keyword) return message.channel.send('❌ يرجى كتابة كلمة الرتبة للشراء.');

    const roles = await db.get('roles') || [];
    const item = roles.find(r => r.keyword === keyword);
    if (!item) return message.channel.send('❌ الرتبة غير موجودة.');

    const member = await message.guild.members.fetch(message.author.id).catch(() => null);
    if (!member) return;

    if (member.roles.cache.has(item.roleId)) {
      return message.channel.send(`⚠️ لديك رتبة **${item.name}** بالفعل.`);
    }

    const bankId = await db.get('bankId');
    const probotId = await db.get('probotId');

    if (!bankId || !probotId) {
      return message.channel.send('❌ لم يتم تعيين حساب البنك أو آي دي ProBot بعد.');
    }

    const taxedPrice = Math.floor(item.price * TAX_RATE) + 1;

    const embed = new EmbedBuilder()
      .setTitle("عملية الشراء 🛒")
      .setDescription(
        `المنتج: \`${item.name}\`\n` +
        `السعر بدون ضريبة: \`${item.price}\`\n` +
        `السعر مع الضريبة: \`${taxedPrice}\`\n\n` +
        `يرجى تحويل المبلغ باستخدام الأمر التالي:`
      )
      .setColor("Green");

    await message.channel.send({ embeds: [embed] });
    await message.channel.send(`#credit ${bankId} ${taxedPrice}`);


    const filter = m =>
      m.author.id === probotId &&
      m.content.includes(`:moneybag: | ${message.author.username}, has transferred \``);

    const collector = message.channel.createMessageCollector({ filter, max: 1, time: 180000 });

    collector.on('collect', async () => {
      const member = await message.guild.members.fetch(message.author.id).catch(() => null);
      if (!member) return;

      if (member.roles.cache.has(item.roleId)) {
        return message.channel.send(`⚠️ لديك رتبة **${item.name}** بالفعل.`);
      }

      const role = message.guild.roles.cache.get(item.roleId);
      const room = message.guild.channels.cache.get(item.roomId);

      if (role) await member.roles.add(role).catch(console.error);
      if (room) await room.permissionOverwrites.edit(member.id, { ViewChannel: true }).catch(console.error);

      message.channel.send(`🎉 تم منحك رتبة **${item.name}**، تحقق من الروم <#${item.roomId}>.`);
    });

    collector.on('end', collected => {
      if (collected.size === 0) {
        message.channel.send('❌ لم يتم تأكيد التحويل خلال الوقت المحدد.');
      }
    });
  }
});

const TOKEN = process.env.DISCORD_TOKEN || 'توكن البوت هنا';
if (!TOKEN || TOKEN === 'توكن البوت هنا') {
  console.log('❌ ضع توكن البوت في آخر index.js أو في متغير البيئة DISCORD_TOKEN');
  process.exit(1);
}
process.on('unhandledRejection', (e) => console.error('unhandledRejection:', e));
client.login(TOKEN);
