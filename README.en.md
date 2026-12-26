<p align="center"><img src="docs/images/banniere-en.webp" alt="Couac Street: the pond and its shops on the TV, shopping on a phone" width="100%"></p>

<p align="center"><a href="README.md">Français</a> · <b>English</b></p>

# Couac Street

**Three shops, one pond, one fox. And a granny who gets rich by doing almost nothing.**

Couac Street is a board game for the living room. The pond is on the TV, everyone plays in secret on their phone, and the talking, boasting and bluffing happen out loud. You buy shares in the Windmill, the Bakery and the Ice cream stand. Prices climb, prices crash. In the end, the richest duck wins.

And without ever opening a textbook, you know what a share, a dividend, an index fund and a crash are.

- **2 to 4 players**, or **alone** against ducks played by the computer, ages 10 and up.
- **About 10 to 45 minutes**, depending on the length you pick: 10, 20 or 30 years at the pond.
- **No rules to read first**: one new idea at a time, explained by Granny Mallard.
- **Free**, no ads, no account, in English and French.

[**Try the game**](#try-the-game) · [A year at the pond](#a-year-at-the-pond) · [What you learn](#what-you-learn)

## Why this game

Money is with us all our lives, yet investing is rarely taught at school, and even more rarely taught with a laugh. Most people hear about it late, in complicated words, often when they already have something to lose.

Couac Street grew out of a simple wish: to discover the basics of investing around a real game, with luck, twists and a little bad faith. Here, mistakes cost nothing. You sell too early, you panic at the fox, you put everything into ice cream, and you play again.

## A year at the pond

Everyone starts with 300 Couacs, the currency of the pond (“couac” is a French duck’s “quack”). Every year has four seasons.

**Spring.** Payday, and the summer forecast goes up.

**Summer.** Everyone buys and sells at the same time, on their own screen. Then sunshine or rain settles the fate of the Ice cream stand.

<img src="docs/images/ete-en.webp" alt="Summer: the price of one share in each shop, and everyone’s fortune" width="100%">

**Autumn.** The news moves the prices. Some players got it early, in a secret letter. Did they tell you? Did they lie?

<img src="docs/images/automne-en.webp" alt="Autumn: the Pond Gazette reports a broken oven, the Bakery loses 20" width="100%">

**Winter.** Shares lay eggs, and you collect them with a fingertip. Then the ranking is revealed, from last to first.

<img src="docs/images/hiver-en.webp" alt="Winter: the ranking for year 7" width="100%">

### It all happens on your phone

Buy shares, read a secret letter, collect your eggs and, when playing alone, listen to what your rivals claim.

<img src="docs/images/telephones-en.webp" alt="Four phone screens: shopping, a secret letter, the egg harvest, solo mode" width="100%">

### And sometimes, the whole pond goes wild

| The fox | Going public |
| --- | --- |
| <img src="docs/images/renard-en.webp" alt="The fox is on the jetty: stay or fly away?"> | <img src="docs/images/bourse-en.webp" alt="The Battery Rooster goes public at 100 a share"> |
| Every price plunges. Stay, or sell everything and fly away? Everyone votes in secret, then the die decides. | The Battery Rooster costs 100 a share. And in three days? Each player reads just one envelope, then stakes. |

Bosses, patents, pecks, trades, bills, loans, bubbles: these extras join one by one, game after game. The game explains each of them when it appears. The [full written rules](docs/regles.md) are in French.

## Beat Granny Mallard

Granny plays against you in every game. She has no inside information, guesses nothing and never sells. She just buys a little piece of all three shops, every year. And she is formidable.

<img src="docs/images/fin-en.webp" alt="End of the game: Léa beats Granny Mallard by 190 Couacs" width="100%">

Finish ahead of the other players and you win. Beat Granny too, and it is the **Grand Couac**.

## What you learn

The game shows you first, then gives you the real word.

| At the pond | In real life |
| --- | --- |
| A piece of a shop | A share |
| The egg laid every winter | A dividend |
| The Ice cream stand, soaring or sinking with the weather | Volatility |
| The Big Basket, a piece of all three shops | An index fund |
| The fox | A market crash |
| The craze around a shop | A speculative bubble |
| The town loan | A bond |
| Borrowing | Leverage |
| The secret letter | Inside information. Using it for real is called insider trading |

Gains are much faster than in real life, on purpose. Couac Street is a game, not financial advice.

## Try the game

You need a computer, connected to the TV if you play together, a phone or tablet per player on the same Wi-Fi, and [Node.js](https://nodejs.org) 18 or later. Nothing else to install.

```
git clone https://github.com/kraekar-code/Quack-Street.git
cd Quack-Street
node server.js
```

Then open `http://localhost:4242/?lang=en`, choose “Together” or “Play alone”, and scan the QR code with the phones. Playing alone takes a single screen. The language button is on every home screen and at the bottom of each phone.

No `git`? Use the green **Code** button, then **Download ZIP**.

The [technical guide](docs/technique.md) (in French) covers hosting and how the code is organised.

## Take part

The game is young and changing fast. Thoughts after a game, a bug, an idea: [open an issue](https://github.com/kraekar-code/Quack-Street/issues). Tell us above all where you hesitated, and when you laughed.

## Licence

Free to use, change and share for **noncommercial** purposes. You may not sell it: the project owner keeps that right. For commercial use, ask first by opening an issue.

| What | Licence |
| --- | --- |
| The code, including `outils/` and `test/` | [PolyForm Noncommercial 1.0.0](LICENSE.md) |
| Images, logos, music, sound effects, voices, videos and game texts | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), credit: “Couac Street, projet kraekar-code/Quack-Street” |
| Real duck recordings, fonts, QR codes | Their authors’ own licences, see the credits |

By contributing, you agree to these licences and also let the project owner use your contribution commercially.

## Credits

Art direction “La Mare en boîte”: origins and adaptations in [`public/art/LICENCES.md`](public/art/LICENCES.md). Original music and sound effects, and real ducks recorded by Denis Chardonnet (BigSoundBank, CC0): details in [`public/son/LICENCES.md`](public/son/LICENCES.md). Fonts Londrina Solid and Overlock (SIL Open Font License 1.1). QR codes by Kazuhiko Arase’s qrcode-generator ([MIT licence](public/vendor/qrcode-LICENCE.txt)).
