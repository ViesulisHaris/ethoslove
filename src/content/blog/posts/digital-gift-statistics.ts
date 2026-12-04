import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "digital-gift-statistics",
  published: "2026-12-04",
  occasion: "just-because",
  templates: ["the-letter", "birthday-cinema"],
  content: {
    en: {
      title: "Digital gift statistics 2026: what 19,154 gifts showed",
      description: "Digital gift and ecard statistics from 19,154 gifts: 77% of those at least 30 days old were opened by a second person, 57% of them within an hour.",
      keyword: "digital gift statistics",
      lead: "These digital gift statistics come from our own records: 19,154 gifts sent through Ethos between 6 September and 4 December 2026. Of the 13,311 that were at least 30 days old, about three in four (77%) were opened by a second person. Of those, 57% were opened within an hour of being sent and one in three got a reaction back, usually within minutes. Of opened gifts at least 60 days old, 41% were opened again on a later day. Below is every number and how we counted it.",
      takeaways: [
        "77% of digital gifts at least 30 days old were opened by a second person. Of those, 57% were opened within an hour and 86% within a day.",
        "41% of opened gifts at least 60 days old were opened again on a later day, and 13% were still being opened a month later.",
        "One in three opened gifts got a reaction back, and six in ten of those reactions arrived within five minutes of opening.",
        "Seven in ten opens happened on an iPhone or iPad, so check yours on a phone before you send it.",
        "Of the 108 gifts scheduled ahead, three in four were set to open just after midnight.",
      ],
      body: [
        { type: "h2", text: "The numbers at a glance" },
        {
          type: "p",
          text: "Everything here is a count of what happened, not a survey of what people say they do. The gifts are the ones made on this site, so read them as a picture of one kind of [digital gift](/gifts): a page made for one person, with a message, photos and music, sent as a link. Some people call this an ecard. It is not a gift card or a voucher, so you will find no market-size or spending figures here, only what people did with the gifts they sent and received.",
        },
        {
          type: "table",
          head: ["What we counted", "Result"],
          rows: [
            ["Gifts sent, 6 Sep to 4 Dec 2026", "19,154"],
            ["Gifts at least 30 days old that a second person opened", "77% (10,247 of 13,311)"],
            ["Half of opened gifts were first opened within", "27 minutes"],
            ["Opened gifts first opened within an hour of sending", "57%"],
            ["Opened gifts first opened within a day", "86%"],
            ["Opened gifts opened again on a later day", "41%"],
            ["Opened gifts still being opened a week later", "24%"],
            ["Opened gifts still being opened a month later", "13%"],
            ["Opened gifts that got a reaction back", "34%"],
            ["Reactions sent within five minutes of opening", "62%"],
            ["Share of all opens on an iPhone or iPad", "71.5%"],
          ],
        },
        {
          type: "p",
          text: "The 77% is a share of the 13,311 gifts that were at least 30 days old. Every \"opened gifts\" row below it is a share of the gifts a second person opened, not of all gifts. The opening times and the reactions use the same gifts (10,247 of the 13,311 were opened by a second person). The come-back figures use gifts at least 60 days old (8,333, of which 6,314 were opened), so each had time to be opened again. Devices, days of the week, scheduling, which reaction was sent and which template was chosen all use the full 19,154. \"A second person\" is our reading of a second phone or connection: the last section says how that was counted and where it can be wrong.",
        },
        { type: "h2", text: "How fast a digital gift or ecard gets opened" },
        {
          type: "p",
          text: "Half of the gifts that were opened were opened within 27 minutes of being sent. 57% were opened within the hour and 86% within a day. A link sent to someone's phone is opened fast, which makes the moment you press send part of the gift.",
        },
        {
          type: "p",
          text: "About a quarter of gifts (23%) were never opened by a second person in the time we counted. Some of those were tests and drafts the sender only looked at themselves. Some were sent and missed. If yours matters, say one line with it (\"I made you something, open it when you're alone\") so it is not taken for a forwarded link.",
        },
        {
          type: "tip",
          title: "Send it when they can answer",
          text: "Most reactions come within minutes of opening. If you send at the start of their shift or during an exam, you get silence for hours and start to wonder. Pick a time when they have a moment, and stay near your phone.",
        },
        { type: "h2", text: "How often a digital gift is opened again" },
        {
          type: "p",
          text: "This is the number we did not expect. Of the gifts that were opened, 41% were opened again on a different day. 24% were still being opened a week or more after the first time, and 13% a month or more after. One in three opened gifts was opened at least three more times after the sender's first look.",
        },
        {
          type: "p",
          text: "We cannot tell who came back: the person it was made for rereading it, or the sender looking at what they made. Either way the gift did not end on the day it was sent. A paper card ends up in a drawer. A link stays in a chat, one tap away, and people use that.",
        },
        {
          type: "p",
          text: "It changes what is worth writing. A joke about this week is gone by the second reading. A memory with a date in it, a reason you love them, a line about who they are to you: those are the parts that hold up on the tenth opening. Our guide to [how to write a love letter](/blog/how-to-write-a-love-letter) is built around that kind of line.",
        },
        {
          type: "p",
          text: "The gift that was reopened most, among templates with at least 60 opened gifts, was not the most common one. Birthday Cinema, where the person blows out candles on the screen, was opened 3.4 more times on average after the sender's first look (127 gifts, each at least 30 days old). The Letter, by far the most sent, was opened 2.2 more times. Birthday Cinema is a paid gift, and people who pay may simply care more, so with 127 gifts take that as a hint, not a law.",
        },
        {
          type: "template",
          slug: "birthday-cinema",
          note: "Reopened more than any other kind of gift with at least 60 opened: curtains, candles and confetti, and they blow to make a wish.",
        },
        { type: "h2", text: "How people react to a digital gift" },
        {
          type: "p",
          text: "One in three gifts that were opened (34%) got a reaction sent back through the gift itself. Many more people will have answered by text or by calling, which we cannot see, so one in three is the floor.",
        },
        {
          type: "p",
          text: "They answer fast. Half of the reactions arrived within about three minutes of the opening, 62% within five and 70% within ten. Of the 5,718 reactions sent across all the gifts (some people sent more than one), 75% were the red heart, 15% the face holding back tears and 9% the crying face. Laughter was almost never the answer: under 1%.",
        },
        {
          type: "p",
          text: "People often hold back from sending something because they are not sure it will be welcome. Research says that worry is usually wrong. In a series of experiments published online in the [Journal of Personality and Social Psychology](https://pubmed.ncbi.nlm.nih.gov/35816566/) in 2022, people who reached out with a short message or a small gift consistently underestimated how much the other person appreciated it, and the gap was widest when the gesture came as a surprise. Our count fits: the usual answer is a heart, sent within minutes.",
        },
        { type: "h2", text: "iPhone or Android: what digital gifts are opened on" },
        {
          type: "p",
          text: "Of the 50,514 times a gift was opened, 71.5% were on an iPhone or iPad, 22.4% on Android and 6% on a computer. That is far more Apple than the world at large: [Statcounter's figures for November 2026](https://gs.statcounter.com/os-market-share/mobile/worldwide) put iOS at 27.9% of mobile web use worldwide and [56.7% in the United States](https://gs.statcounter.com/os-market-share/mobile/united-states-of-america).",
        },
        {
          type: "p",
          text: "Two things follow. Whatever you make will almost certainly be seen on a small upright screen, so use photos that work tall, and keep the message in short paragraphs. And look at it on a phone yourself before sending, even if you made it on a laptop.",
        },
        { type: "h2", text: "When people send, and what they schedule" },
        {
          type: "p",
          text: "Saturday is the busiest day for sending a digital gift. On a median Saturday 207 gifts were sent, against 91 on a median Tuesday, the quietest. Sunday and Thursday tie for second at 157. A few very busy days pull the plain average up to 213 a day, which is why we use the median.",
        },
        {
          type: "p",
          text: "Scheduling is one of the paid extras, and only a small number of gifts (108) were scheduled to open later, but what people did with the timer was clear: about three in four set it for the hour after midnight, and half of all scheduled gifts were set less than a day ahead. That is the birthday pattern: make it in the evening, let it open as the date changes. There is a full plan for that in [midnight birthday surprise ideas](/blog/midnight-birthday-surprise-ideas).",
        },
        { type: "h2", text: "The most popular kinds of digital gift" },
        {
          type: "p",
          text: "Words win. 79% of the gifts were made with [The Letter](/templates/the-letter), and another 13% with Constellations, which is built from photos. {note:Part of that is price: a short Letter can be sent without paying, so it is where most people start.|Part of that is price: The Letter can be sent without paying, so it is where most people start.} Everything else, from bouquets to birthday scenes, shared the remaining 8%.",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "Four in five gifts in the count were letters. If you are not sure what to make, this is what most people choose.",
        },
        { type: "h2", text: "How we counted" },
        {
          type: "list",
          items: [
            "**What was counted.** Every gift published on Ethos from 6 September to 4 December 2026: when it was sent, which template it used, when it was opened, on what kind of device, and whether a reaction came back.",
            "**What was not read.** No message, name, photo or address. An opening is recorded against an anonymous code, never a person. The code is made from the connection and the browser and changes every day, and the same code opening a gift twice in a day counts once.",
            "**Sender and receiver.** The first opening usually comes a minute after publishing, which is the sender checking it. We treated that first opening as the sender and every later one as a second person. This errs both ways. A sender who looks again the next day, or on mobile data instead of wifi, is counted as a second person, so the 77% is probably a little high. The daily change of code cannot explain most of it: in 78% of those gifts the second opening came the same calendar day as the first (in universal time), when the code had not yet changed. A gift that two people open on the same phone is undercounted.",
            "**Why older gifts only.** Since 20 November a signed-in sender's own look is no longer recorded, which would blur the first-opening rule, so the opening and reaction figures use gifts sent by 4 November (at least 30 days old on 4 December, so each had time to be opened).",
            "**Days of the week** are in universal time, so a late Saturday night in New York counts as Sunday.",
            "**Limits.** These are gifts made on one site over three months of 2026. They describe how this kind of gift is used, not every gift card or voucher sold online.",
          ],
        },
        {
          type: "p",
          text: "You are welcome to quote any figure here. Please credit it as \"Ethos, count of 19,154 digital gifts sent 6 September to 4 December 2026\" with a link to this page.",
        },
      ],
      faq: [
        {
          q: "Do people actually open digital gifts?",
          a: "Yes. In our count, 77% of gifts at least 30 days old were opened by a second person, and that total includes drafts and tests people never meant to send. Of the ones that were opened, 86% were opened within a day.",
        },
        {
          q: "What is the open rate for an ecard?",
          a: "In our count, 77% of digital gifts sent as a link (those at least 30 days old) were opened by a second person, and 86% of those were opened within a day. That figure is for a link the sender shared themselves, usually in a chat or a text message, counted from real openings. An ecard delivered by email may be opened less often, and we have no count for those.",
        },
        {
          q: "How quickly is a digital gift opened?",
          a: "Of the digital gifts that were opened, half were opened within 27 minutes of being sent and 57% within an hour. A link on a phone is opened fast, so choose a time when the person can look at it properly.",
        },
        {
          q: "Do people look at a digital gift more than once?",
          a: "Often. 41% of opened gifts were opened again on a later day, 24% were still being opened a week later and 13% a month later. We cannot tell whether that is the receiver rereading it or the sender looking again.",
        },
        {
          q: "How do people react to a digital gift?",
          a: "One in three gifts that were opened got a reaction sent through the gift itself, and three quarters of those reactions were a red heart. Half of the reactions came within about three minutes of opening, so expect an answer quickly if they are not busy.",
        },
        {
          q: "Where do these statistics come from?",
          a: "From Ethos's own records of gifts sent between 6 September and 4 December 2026. We counted times, devices and reactions only. No message, photo or name was read, and openings are tied to an anonymous code that changes every day.",
        },
      ],
    },
  },
};
