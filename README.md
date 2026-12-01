# Roles Shop Bot — Sell Discord Roles

> A Discord bot that sells roles for ProBot credits. Supports slash and prefix commands, and automatically grants the role and unlocks the room once the transfer is confirmed.

[🌐 Live page / صفحة المشروع](https://ahmadds.qzz.io/w/rank-shop-bot) · [⬇️ Download / تحميل](https://ahmadds.qzz.io/files/sell_role.zip)

**Version:** 1.0.0  
**Language:** JavaScript  
`Discord` `Bot` `JavaScript` `Node.js` `ProBot` `Roles` `Shop` `Dark Studio`

## 🚀 Setup
1. Download the project and extract it, then install Node.js on your PC, or make sure it's on your hosting
2. Open `index.js` and put your bot token at the end of the file (or use the `DISCORD_TOKEN` environment variable)
3. Enable Message Content Intent for the bot in the Discord Developer Portal
4. Open a terminal in the project folder (type `cmd` in the folder's address bar and press Enter), then install the packages with the {{Install packages command}}
5. Start it with the {{Run command}}
6. In your server (admins only), use `/setbank` to set the bank account and `/setprobot` to set ProBot's ID
7. Add roles for sale with `/addrole` (name, buy keyword, price, role ID, room ID)
8. A member buys with `$buy keyword` and sends the payment using the command shown to them; once ProBot confirms it, they get the role automatically

```bash
# Install packages command
npm install
# Run command
node index.js
```

## 🚀 طريقة التشغيل
1. نزّل المشروع وفك الضغط عنه، وثبّت Node.js على جهازك أو تأكد إنه مثبت على الاستضافة
2. افتح `index.js` وضع توكن البوت في آخره (أو استخدم متغير البيئة DISCORD_TOKEN)
3. فعّل Message Content Intent للبوت من Discord Developer Portal
4. افتح الـ cmd داخل مجلد المشروع (اكتب cmd في شريط عنوان المجلد واضغط Enter)، ثم نزّل الحزم عن طريق {{أمر تثبيت الحزم}}
5. شغّل المشروع عن طريق {{أمر التشغيل}}
6. في السيرفر (للمسؤولين فقط) استخدم /setbank لتحديد حساب البنك و /setprobot لتحديد آي دي ProBot
7. أضف الرتب للبيع بالأمر /addrole (الاسم، كلمة الشراء، السعر، آي دي الرتبة، آي دي الروم)
8. العضو يشتري بالأمر $buy كلمة_الشراء ويحوّل المبلغ بالأمر الذي يظهر له، وبعد تأكيد ProBot يحصل على الرتبة تلقائياً

## 📝 بالعربي

**بوت بيع رتب ديسكورد**

بوت ديسكورد لبيع الرتب مقابل كريدت ProBot، يدعم أوامر السلاش والبريفكس، ويعطي الرتبة ويفتح الروم تلقائياً بعد تأكيد التحويل.

---
Made with ❤️ — more projects at https://ahmadds.qzz.io

📦 [All versions / كل الإصدارات](https://github.com/lnmx7/rank-shop-bot/releases)
