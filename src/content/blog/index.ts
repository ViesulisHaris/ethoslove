import type { GiftLocale } from "@/lib/gift/schema";
import type { Currency } from "@/lib/pricing/products";
import type { BlogContent, BlogPost } from "./types";
import { fillContent } from "./fill";
import { post as virtualDateIdeasLongDistance } from "./posts/virtual-date-ideas-long-distance";
import { post as howToSurpriseYourGirlfriend } from "./posts/how-to-surprise-your-girlfriend";
import { post as firstAnniversaryIdeasForBoyfriend } from "./posts/first-anniversary-ideas-for-boyfriend";
import { post as anniversaryIdeasAtHome } from "./posts/anniversary-ideas-at-home";
import { post as longDistanceAnniversaryIdeas } from "./posts/long-distance-anniversary-ideas";
import { post as midnightBirthdaySurpriseIdeas } from "./posts/midnight-birthday-surprise-ideas";
import { post as lastMinuteBirthdayGiftForBoyfriend } from "./posts/last-minute-birthday-gift-for-boyfriend";
import { post as whatToGetABoyfriendWhoWantsNothing } from "./posts/what-to-get-a-boyfriend-who-wants-nothing";
import { post as photoGiftIdeasForBoyfriend } from "./posts/photo-gift-ideas-for-boyfriend";
import { post as howToMakeADigitalScrapbook } from "./posts/how-to-make-a-digital-scrapbook";
import { post as longDistanceChristmasGiftIdeas } from "./posts/long-distance-christmas-gift-ideas";
import { post as christmasLetterToBoyfriend } from "./posts/christmas-letter-to-boyfriend";
import { post as birthdayLetterToBoyfriend } from "./posts/birthday-letter-to-boyfriend";
import { post as sorryMessageForGirlfriend } from "./posts/sorry-message-for-girlfriend";
import { post as loveLetterToHusband } from "./posts/love-letter-to-husband";
import { post as songsToDedicateToYourBoyfriend } from "./posts/songs-to-dedicate-to-your-boyfriend";
import { post as christmasMessageForGirlfriend } from "./posts/christmas-message-for-girlfriend";
import { post as goodNightMessagesForHim } from "./posts/good-night-messages-for-him";
import { post as lastMinuteChristmasGiftForGirlfriend } from "./posts/last-minute-christmas-gift-for-girlfriend";
import { post as christmasProposalIdeas } from "./posts/christmas-proposal-ideas";
import { post as christmasLetterToMom } from "./posts/christmas-letter-to-mom";
import { post as christmasMessageForBoyfriend } from "./posts/christmas-message-for-boyfriend";
import { post as merryChristmasWishes } from "./posts/merry-christmas-wishes";
import { post as whatToWriteInAChristmasCard } from "./posts/what-to-write-in-a-christmas-card";
import { post as whatToWriteInAValentinesCard } from "./posts/what-to-write-in-a-valentines-card";
import { post as scratchCardIdeas } from "./posts/scratch-card-ideas";
import { post as valentinesDayScavengerHunt } from "./posts/valentines-day-scavenger-hunt";
import { post as valentinesDayMessageForMom } from "./posts/valentines-day-message-for-mom";
import { post as graduationWishesForBestFriend } from "./posts/graduation-wishes-for-best-friend";
import { post as goodNightMessagesForHer } from "./posts/good-night-messages-for-her";
import { post as fortuneCookieMessages } from "./posts/fortune-cookie-messages";
import { post as surpriseTripRevealIdeas } from "./posts/surprise-trip-reveal-ideas";
import { post as virtualFlowersForGirlfriend } from "./posts/virtual-flowers-for-girlfriend";
import { post as questionsToAskYourBoyfriend } from "./posts/questions-to-ask-your-boyfriend";
import { post as questionsToAskYourGirlfriend } from "./posts/questions-to-ask-your-girlfriend";
import { post as loveLetterForBoyfriend } from "./posts/love-letter-for-boyfriend";
import { post as loveLetterForGirlfriend } from "./posts/love-letter-for-girlfriend";
import { post as birthdayMessageForHusband } from "./posts/birthday-message-for-husband";
import { post as howToSayILoveYouForTheFirstTime } from "./posts/how-to-say-i-love-you-for-the-first-time";
import { post as whatToSayWhenYouPropose } from "./posts/what-to-say-when-you-propose";
import { post as sixMonthAnniversaryIdeas } from "./posts/6-month-anniversary-ideas";
import { post as anniversaryLetterToBoyfriend } from "./posts/anniversary-letter-to-boyfriend";
import { post as cuteThingsToSayToYourBoyfriend } from "./posts/cute-things-to-say-to-your-boyfriend";
import { post as cuteThingsToSayToYourGirlfriend } from "./posts/cute-things-to-say-to-your-girlfriend";
import { post as goodMorningMessagesForHer } from "./posts/good-morning-messages-for-her";
import { post as goodMorningMessagesForHim } from "./posts/good-morning-messages-for-him";
import { post as halloweenIdeasForCouples } from "./posts/halloween-ideas-for-couples";
import { post as howToApologizeToYourBoyfriend } from "./posts/how-to-apologize-to-your-boyfriend";
import { post as howToWriteALoveLetter } from "./posts/how-to-write-a-love-letter";
import { post as longDistanceBirthdayIdeas } from "./posts/long-distance-birthday-ideas-for-boyfriend";
import { post as monthiversaryIdeas } from "./posts/monthiversary-ideas";
import { post as openWhenLetterIdeas } from "./posts/open-when-letter-ideas";
import { post as paragraphsForYourGirlfriend } from "./posts/paragraphs-for-your-girlfriend";
import { post as reasonsWhyILoveYou } from "./posts/reasons-why-i-love-you";
import { post as thinkingOfYouMessagesForHim } from "./posts/thinking-of-you-messages-for-him";
import { post as wordsOfAffirmation } from "./posts/words-of-affirmation";
import { post as theFiveLoveLanguages } from "./posts/the-5-love-languages";
import { post as questionsToAskYourPartner } from "./posts/questions-to-ask-your-partner";
import { post as questionsToAskYourHusband } from "./posts/questions-to-ask-your-husband";
import { post as questionsToAskYourWife } from "./posts/questions-to-ask-your-wife";
import { post as questionsForCouples } from "./posts/questions-for-couples";
import { post as giftGivingLoveLanguage } from "./posts/gift-giving-love-language";
import { post as actsOfServiceLoveLanguage } from "./posts/acts-of-service-love-language";
import { post as deepQuestionsToAskYourBoyfriend } from "./posts/deep-questions-to-ask-your-boyfriend";
import { post as paragraphsForHim } from "./posts/paragraphs-for-him";
import { post as physicalTouchLoveLanguage } from "./posts/physical-touch-love-language";
import { post as longDistanceRelationshipQuotes } from "./posts/long-distance-relationship-quotes";
import { post as longDistanceRelationshipTips } from "./posts/long-distance-relationship-tips";
import { post as longDistanceRelationshipGames } from "./posts/long-distance-relationship-games";
import { post as twentyOneQuestionsForCouples } from "./posts/21-questions-for-couples";
import { post as flirtyQuestionsToAskYourBoyfriend } from "./posts/flirty-questions-to-ask-your-boyfriend";
import { post as loveNotesForHim } from "./posts/love-notes-for-him";
import { post as loveNotesForHer } from "./posts/love-notes-for-her";
import { post as wouldYouRatherQuestionsForCouples } from "./posts/would-you-rather-questions-for-couples";
import { post as tenYearAnniversaryIdeas } from "./posts/10-year-anniversary-ideas";
import { post as howToMakeAFamilyCookbook } from "./posts/how-to-make-a-family-cookbook";
import { post as origamiCraneMeaning } from "./posts/origami-crane-meaning";
import { post as thirtySixQuestionsToFallInLove } from "./posts/36-questions-to-fall-in-love";
import { post as happyMothersDayMessages } from "./posts/happy-mothers-day-messages";
import { post as valentinesDayPuns } from "./posts/valentines-day-puns";
import { post as valentineWeekList } from "./posts/valentine-week-list";
import { post as birthdayWishesForBoyfriend } from "./posts/birthday-wishes-for-boyfriend";
import { post as whatToWriteInBoyfriendsBirthdayCard } from "./posts/what-to-write-in-boyfriends-birthday-card";
import { post as longDistanceRelationshipGifts } from "./posts/long-distance-relationship-gifts";
import { post as digitalLoveLetterWebsitesCompared } from "./posts/digital-love-letter-websites-compared";
import { post as digitalBouquetMakersCompared } from "./posts/digital-bouquet-makers-compared";
import { post as deepQuestionsToAskYourGirlfriend } from "./posts/deep-questions-to-ask-your-girlfriend";
import { post as gifftMeAlternatives } from "./posts/gifft-me-alternatives";
import { post as digitalGiftWebsitesCompared } from "./posts/digital-gift-websites-compared";
import { post as truthOrDareQuestionsForCouples } from "./posts/truth-or-dare-questions-for-couples";
import { post as qualityTimeLoveLanguage } from "./posts/quality-time-love-language";
import { post as questionsToAskYourCrush } from "./posts/questions-to-ask-your-crush";
import { post as funnyQuestionsToAskYourBoyfriend } from "./posts/funny-questions-to-ask-your-boyfriend";
import { post as funnyQuestionsToAskYourGirlfriend } from "./posts/funny-questions-to-ask-your-girlfriend";
import { post as thisOrThatQuestionsForCouples } from "./posts/this-or-that-questions-for-couples";
import { post as dateNightQuestions } from "./posts/date-night-questions";
import { post as sentimentalGiftsForBoyfriend } from "./posts/sentimental-gifts-for-boyfriend";
import { post as sentimentalGiftsForGirlfriend } from "./posts/sentimental-gifts-for-girlfriend";
import { post as longDistanceGiftsForBoyfriend } from "./posts/long-distance-gifts-for-boyfriend";
import { post as longDistanceGiftsForGirlfriend } from "./posts/long-distance-gifts-for-girlfriend";
import { post as whatToWriteInAnAnniversaryCard } from "./posts/what-to-write-in-an-anniversary-card";
import { post as birthdayLetterToBestFriend } from "./posts/birthday-letter-to-best-friend";
import { post as birthdayMessageForGirlfriend } from "./posts/birthday-message-for-girlfriend";
import { post as graduationMessageForDaughter } from "./posts/graduation-message-for-daughter";
import { post as loveLetterToWife } from "./posts/love-letter-to-wife";
import { post as pregnancyAnnouncementToHusband } from "./posts/pregnancy-announcement-to-husband";
import { post as anniversaryMessageForParents } from "./posts/anniversary-message-for-parents";
import { post as letterToDadFromDaughter } from "./posts/letter-to-dad-from-daughter";
import { post as whatToGetAGirlfriendWhoHasEverything } from "./posts/what-to-get-a-girlfriend-who-has-everything";
import { post as letterToMomFromDaughter } from "./posts/letter-to-mom-from-daughter";
import { post as howToAskHerToBeYourGirlfriend } from "./posts/how-to-ask-her-to-be-your-girlfriend";
import { post as digitalGiftStatistics } from "./posts/digital-gift-statistics";
import { post as happyNewYearWishes } from "./posts/happy-new-year-wishes";
import { post as goldenBirthday } from "./posts/golden-birthday";
import { post as happyHeavenlyBirthday } from "./posts/happy-heavenly-birthday";
import { post as happyBirthdayNiece } from "./posts/happy-birthday-niece";
import { post as happyBirthdayBeautiful } from "./posts/happy-birthday-beautiful";
import { post as valentinesDayQuotes } from "./posts/valentines-day-quotes";
import { post as galentinesDay } from "./posts/galentines-day";
import { post as quotesAboutLove } from "./posts/quotes-about-love";
import { post as loveCoupons } from "./posts/love-coupons";
import { post as longDistanceValentinesDayIdeas } from "./posts/long-distance-valentines-day-ideas";
import { post as valentinesLetterToBoyfriend } from "./posts/valentines-letter-to-boyfriend";
import { post as valentinesDayMessagesForHim } from "./posts/valentines-day-messages-for-him";
import { post as valentinesDayMessagesForHer } from "./posts/valentines-day-messages-for-her";
import { post as lastMinuteValentinesGifts } from "./posts/last-minute-valentines-gifts";
import { post as howToSendAVirtualValentine } from "./posts/how-to-send-a-virtual-valentine";
import { post as valentinesDayWishes } from "./posts/valentines-day-wishes";
import { post as valentinesLetterToGirlfriend } from "./posts/valentines-letter-to-girlfriend";
import { post as valentinesProposalIdeas } from "./posts/valentines-proposal-ideas";
import { post as yourlovepageAlternatives } from "./posts/yourlovepage-alternatives";
import { post as lovepaperAlternatives } from "./posts/lovepaper-alternatives";
import { post as birthdayCardIdeas } from "./posts/birthday-card-ideas";
import { post as happyBirthdayInFrench } from "./posts/happy-birthday-in-french";
import { post as iLoveYouInFrench } from "./posts/i-love-you-in-french";
import { post as iLoveYouInGerman } from "./posts/i-love-you-in-german";
import { post as happyBirthdayQuotes } from "./posts/happy-birthday-quotes";
import { post as happyBirthdayMessage } from "./posts/happy-birthday-message";
import { post as happyBirthdaySister } from "./posts/happy-birthday-sister";
import { post as happyBirthdayBrother } from "./posts/happy-birthday-brother";
import { post as happyBelatedBirthday } from "./posts/happy-belated-birthday";
import { post as birthdayWishesForAFriend } from "./posts/birthday-wishes-for-a-friend";
import { post as happyBirthdayMom } from "./posts/happy-birthday-mom";
import { post as makeAMothersDayCard } from "./posts/make-a-mothers-day-card";
import { post as happyBirthdaySon } from "./posts/happy-birthday-son";
import { post as happyAnniversaryWishes } from "./posts/happy-anniversary-wishes";
import { post as howToAskSomeoneToBeYourValentine } from "./posts/how-to-ask-someone-to-be-your-valentine";
import { post as romanticGesturesForValentinesDay } from "./posts/romantic-gestures-for-valentines-day";
import { post as valentinesDayIdeasForHim } from "./posts/valentines-day-ideas-for-him";
import { post as valentinesDayIdeasForGirlfriend } from "./posts/valentines-day-ideas-for-girlfriend";
import { post as lovePoemsForHim } from "./posts/love-poems-for-him";
import { post as thankYouMessageForBoyfriend } from "./posts/thank-you-message-for-boyfriend";
import { post as longDistanceMessagesForHim } from "./posts/long-distance-messages-for-him";
import { post as newYearMessageForGirlfriend } from "./posts/new-year-message-for-girlfriend";
import { post as oneYearAnniversaryMessageForGirlfriend } from "./posts/one-year-anniversary-message-for-girlfriend";
import { post as graduationMessageForBoyfriend } from "./posts/graduation-message-for-boyfriend";
import { post as whatToSayToYourBoyfriendWhenHesStressed } from "./posts/what-to-say-to-your-boyfriend-when-hes-stressed";
import { post as happyBirthdayCousin } from "./posts/happy-birthday-cousin";
import { post as happyBirthdayAunt } from "./posts/happy-birthday-aunt";
import { post as happyBirthdayGrandma } from "./posts/happy-birthday-grandma";
import { post as happyBirthdayGrandpa } from "./posts/happy-birthday-grandpa";
import { post as birthdayWishesForWife } from "./posts/birthday-wishes-for-wife";
import { post as howToAskAGuyToBeYourBoyfriend } from "./posts/how-to-ask-a-guy-to-be-your-boyfriend";
import { post as happyBirthdayUncle } from "./posts/happy-birthday-uncle";
import { post as christmasWishesForDaughter } from "./posts/christmas-wishes-for-daughter";
import { post as happyBirthdayDaughter } from "./posts/happy-birthday-daughter";
import { post as happyBirthdayDad } from "./posts/happy-birthday-dad";
import { post as qrCodeGiftIdeas } from "./posts/qr-code-gift-ideas";
import { post as whatToWriteInAGraduationCard } from "./posts/what-to-write-in-a-graduation-card";
import { post as gamesToPlayOverText } from "./posts/games-to-play-over-text";
import { post as valentinesDayPoems } from "./posts/valentines-day-poems";
import { post as valentineForBestFriend } from "./posts/valentine-for-best-friend";
import { post as valentinesDayPhotoIdeas } from "./posts/valentines-day-photo-ideas";
import { post as missYouMessagesForHer } from "./posts/miss-you-messages-for-her";
import { post as motherDaughterQuotes } from "./posts/mother-daughter-quotes";
import { post as petNamesForBoyfriend } from "./posts/pet-names-for-boyfriend";
import { post as loveQuotesForHim } from "./posts/love-quotes-for-him";
import { post as loveQuotesForHer } from "./posts/love-quotes-for-her";
import { post as lovePoemsForHer } from "./posts/love-poems-for-her";
import { post as cuteNicknamesForGirlfriend } from "./posts/cute-nicknames-for-girlfriend";
import { post as virtualHug } from "./posts/virtual-hug";
import { post as virtualKiss } from "./posts/virtual-kiss";
import { post as secretAdmirerNotes } from "./posts/secret-admirer-notes";
import { post as thingsToTalkAboutWithYourBoyfriend } from "./posts/things-to-talk-about-with-your-boyfriend";
import { post as neverHaveIEverQuestionsForCouples } from "./posts/never-have-i-ever-questions-for-couples";
import { post as letterToMyDaughter } from "./posts/letter-to-my-daughter";
import { post as letterToMyGranddaughter } from "./posts/letter-to-my-granddaughter";
import { post as getWellSoonMessages } from "./posts/get-well-soon-messages";
import { post as letterToMySon } from "./posts/letter-to-my-son";
import { post as happyBirthdayPoem } from "./posts/happy-birthday-poem";
import { post as birthdayCountdownIdeas } from "./posts/birthday-countdown-ideas";
import { post as birthdayScavengerHunt } from "./posts/birthday-scavenger-hunt";
import { post as twoYearAnniversaryIdeas } from "./posts/2-year-anniversary-ideas";
import { post as fiveYearAnniversaryIdeas } from "./posts/5-year-anniversary-ideas";
import { post as happyAnniversaryToMyWife } from "./posts/happy-anniversary-to-my-wife";
import { post as maidOfHonorSpeech } from "./posts/maid-of-honor-speech";
import { post as bestManSpeech } from "./posts/best-man-speech";
import { post as weddingWishes } from "./posts/wedding-wishes";
import { post as engagementWishes } from "./posts/engagement-wishes";
import { post as anniversaryQuotes } from "./posts/anniversary-quotes";
import { post as happyAnniversaryToMyHusband } from "./posts/happy-anniversary-to-my-husband";
import { post as pregnancyAnnouncementToParents } from "./posts/pregnancy-announcement-to-parents";
import { post as letterToMyBestFriend } from "./posts/letter-to-my-best-friend";
import { post as letterToMyGrandson } from "./posts/letter-to-my-grandson";
import { post as letterToMyGrandmother } from "./posts/letter-to-my-grandmother";
import { post as anniversaryLetterToGirlfriend } from "./posts/anniversary-letter-to-girlfriend";
import { post as letterToMyFutureHusband } from "./posts/letter-to-my-future-husband";
import { post as letterToMySister } from "./posts/letter-to-my-sister";
import { post as valentinesDayIdeasAtHome } from "./posts/valentines-day-ideas-at-home";
import { post as valentinesDayPickUpLines } from "./posts/valentines-day-pick-up-lines";
import { post as giftTagMessages } from "./posts/gift-tag-messages";
import { post as gamesForCouples } from "./posts/games-for-couples";
import { post as threeYearAnniversaryIdeas } from "./posts/3-year-anniversary-ideas";

/**
 * Every post on /blog. A new post is one file in ./posts and one entry here; the list is sorted
 * newest first below, so the order here doesn't matter. docs/blog/PLAYBOOK.md is how they're written.
 */
const POSTS: BlogPost[] = [longDistanceBirthdayIdeas, halloweenIdeasForCouples, reasonsWhyILoveYou, cuteThingsToSayToYourBoyfriend, howToWriteALoveLetter, openWhenLetterIdeas, goodMorningMessagesForHer, paragraphsForYourGirlfriend, cuteThingsToSayToYourGirlfriend, goodMorningMessagesForHim, whatToWriteInBoyfriendsBirthdayCard, thinkingOfYouMessagesForHim, anniversaryLetterToBoyfriend, sixMonthAnniversaryIdeas, monthiversaryIdeas, howToApologizeToYourBoyfriend, virtualDateIdeasLongDistance, howToSurpriseYourGirlfriend, firstAnniversaryIdeasForBoyfriend, anniversaryIdeasAtHome, longDistanceAnniversaryIdeas, midnightBirthdaySurpriseIdeas, lastMinuteBirthdayGiftForBoyfriend, whatToGetABoyfriendWhoWantsNothing, photoGiftIdeasForBoyfriend, howToMakeADigitalScrapbook, longDistanceChristmasGiftIdeas, christmasLetterToBoyfriend, sorryMessageForGirlfriend, loveLetterToHusband, songsToDedicateToYourBoyfriend, christmasMessageForGirlfriend, goodNightMessagesForHim, lastMinuteChristmasGiftForGirlfriend, christmasProposalIdeas, christmasLetterToMom, christmasMessageForBoyfriend, scratchCardIdeas, goodNightMessagesForHer, fortuneCookieMessages, surpriseTripRevealIdeas, virtualFlowersForGirlfriend, questionsToAskYourBoyfriend, questionsToAskYourGirlfriend, loveLetterForBoyfriend, loveLetterForGirlfriend, birthdayMessageForHusband, whatToSayWhenYouPropose, wordsOfAffirmation, questionsToAskYourPartner, wouldYouRatherQuestionsForCouples, longDistanceRelationshipGifts, digitalLoveLetterWebsitesCompared, gifftMeAlternatives, questionsForCouples, giftGivingLoveLanguage, actsOfServiceLoveLanguage, deepQuestionsToAskYourBoyfriend, paragraphsForHim, physicalTouchLoveLanguage, longDistanceRelationshipQuotes, longDistanceRelationshipTips, loveNotesForHim, truthOrDareQuestionsForCouples, qualityTimeLoveLanguage, questionsToAskYourCrush, funnyQuestionsToAskYourBoyfriend, theFiveLoveLanguages, digitalGiftWebsitesCompared, digitalBouquetMakersCompared, deepQuestionsToAskYourGirlfriend, longDistanceRelationshipGames, twentyOneQuestionsForCouples, flirtyQuestionsToAskYourBoyfriend, funnyQuestionsToAskYourGirlfriend, thisOrThatQuestionsForCouples, dateNightQuestions, loveNotesForHer, questionsToAskYourHusband, sentimentalGiftsForBoyfriend, sentimentalGiftsForGirlfriend, longDistanceGiftsForBoyfriend, questionsToAskYourWife, longDistanceGiftsForGirlfriend, whatToWriteInAnAnniversaryCard, birthdayLetterToBestFriend, birthdayMessageForGirlfriend, birthdayLetterToBoyfriend, graduationMessageForDaughter, loveLetterToWife, pregnancyAnnouncementToHusband, anniversaryMessageForParents, letterToDadFromDaughter, whatToGetAGirlfriendWhoHasEverything, howToSayILoveYouForTheFirstTime, letterToMomFromDaughter, howToAskHerToBeYourGirlfriend, merryChristmasWishes, whatToWriteInAChristmasCard, digitalGiftStatistics, happyNewYearWishes, goldenBirthday, happyHeavenlyBirthday, happyBirthdayNiece, happyBirthdayBeautiful, valentinesDayQuotes, galentinesDay, quotesAboutLove, whatToWriteInAValentinesCard, loveCoupons, longDistanceValentinesDayIdeas, valentinesLetterToBoyfriend, valentinesDayMessagesForHim, valentinesDayMessagesForHer, lastMinuteValentinesGifts, howToSendAVirtualValentine, valentinesDayWishes, valentinesLetterToGirlfriend, valentinesProposalIdeas, yourlovepageAlternatives, lovepaperAlternatives, birthdayCardIdeas, happyBirthdayInFrench, iLoveYouInFrench, iLoveYouInGerman, happyBirthdayQuotes, happyBirthdayMessage, makeAMothersDayCard, happyBirthdaySister, birthdayWishesForAFriend, happyBirthdayMom, happyBirthdayBrother, happyBelatedBirthday, happyBirthdaySon, happyBirthdayDaughter, happyBirthdayDad, happyAnniversaryWishes, howToAskSomeoneToBeYourValentine, romanticGesturesForValentinesDay, valentinesDayIdeasForHim, valentinesDayIdeasForGirlfriend, lovePoemsForHim, thankYouMessageForBoyfriend, longDistanceMessagesForHim, newYearMessageForGirlfriend, oneYearAnniversaryMessageForGirlfriend, graduationMessageForBoyfriend, whatToSayToYourBoyfriendWhenHesStressed, happyBirthdayCousin, happyBirthdayAunt, happyBirthdayGrandma, happyBirthdayUncle, christmasWishesForDaughter, happyBirthdayGrandpa, birthdayWishesForWife, howToAskAGuyToBeYourBoyfriend, qrCodeGiftIdeas, gamesToPlayOverText, whatToWriteInAGraduationCard, valentinesDayPoems, valentineForBestFriend, valentinesDayPhotoIdeas, valentinesDayScavengerHunt, valentinesDayMessageForMom, graduationWishesForBestFriend, missYouMessagesForHer, motherDaughterQuotes, petNamesForBoyfriend, cuteNicknamesForGirlfriend, loveQuotesForHim, loveQuotesForHer, lovePoemsForHer, virtualHug, virtualKiss, maidOfHonorSpeech, bestManSpeech, weddingWishes, engagementWishes, anniversaryQuotes, happyAnniversaryToMyHusband, birthdayWishesForBoyfriend, tenYearAnniversaryIdeas, howToMakeAFamilyCookbook, origamiCraneMeaning, thirtySixQuestionsToFallInLove, happyMothersDayMessages, valentinesDayPuns, valentineWeekList, secretAdmirerNotes, thingsToTalkAboutWithYourBoyfriend, neverHaveIEverQuestionsForCouples, letterToMyDaughter, letterToMyGranddaughter, getWellSoonMessages, letterToMySon, happyBirthdayPoem, birthdayCountdownIdeas, birthdayScavengerHunt, twoYearAnniversaryIdeas, fiveYearAnniversaryIdeas, happyAnniversaryToMyWife, pregnancyAnnouncementToParents, letterToMyBestFriend, letterToMyGrandson, giftTagMessages, gamesForCouples, threeYearAnniversaryIdeas, letterToMyGrandmother, anniversaryLetterToGirlfriend, letterToMyFutureHusband, letterToMySister, valentinesDayIdeasAtHome, valentinesDayPickUpLines];

export const BLOG_POSTS: readonly BlogPost[] = [...POSTS].sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));

export function getPost(slug: string): BlogPost | null {
  return BLOG_POSTS.find((p) => p.slug === slug) ?? null;
}

/** The languages a post has been written in. */
export function postLocales(post: BlogPost): GiftLocale[] {
  return post.content.es ? ["en", "es"] : ["en"];
}

/**
 * The post in a language, or in English when it hasn't been translated yet, with its facts about
 * Ethos (prices, the template count, what is free) filled in from the code (./fill.ts): prices in
 * `currency`, the page's, or in every charged currency where there is none.
 */
export function postContent(post: BlogPost, locale: string, currency?: Currency): { content: BlogContent; locale: GiftLocale; translated: boolean } {
  if (locale === "es" && post.content.es) return { content: fillContent(post.content.es, "es", currency), locale: "es", translated: true };
  return { content: fillContent(post.content.en, "en", currency), locale: "en", translated: locale === "en" };
}

/** The date a post last changed. */
export function postModified(post: BlogPost): string {
  return post.updated ?? post.published;
}

/**
 * What to read next: posts for the same occasion, then posts that recommend the same templates,
 * then the newest. Never the post itself.
 */
export function relatedPosts(post: BlogPost, limit = 3): BlogPost[] {
  const score = (other: BlogPost) =>
    (post.occasion && other.occasion === post.occasion ? 2 : 0) + (other.templates.some((t) => post.templates.includes(t)) ? 1 : 0);
  return BLOG_POSTS.filter((p) => p.slug !== post.slug)
    .map((p, i) => ({ p, s: score(p), i }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, limit)
    .map(({ p }) => p);
}
