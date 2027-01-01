// Descriptions written by the builder of the search, who used them to choose its
// weights, limits and synonyms. So they show that the search still works, not how
// well it does on words it has never seen. The coordinator keeps others for that.

export const TUNED_ON = [
  ["tiny message that slides in and then vanishes", "toast"],
  ["confirmation in the corner after saving", "toast"],
  ["pop up that tells you it worked and fades away", "toast"],
  ["small notice at the bottom that goes away on its own", "toast"],
  ["drop down where I can write to filter", "combobox"],
  ["choose a country by typing part of its name", "combobox"],
  ["text field that narrows down a list of choices", "combobox"],
  ["select box you can search", "combobox"],
  ["gray blocks shown while waiting for data", "skeleton"],
  ["placeholder shapes before the content loads", "skeleton"],
  ["page outline that shows while everything is still loading", "skeleton"],
  ["what people see when a list has no items", "empty-state"],
  ["screen for a brand new account with nothing in it", "empty-state"],
  ["message when there are no search results", "empty-state"],
  ["bubble next to a link with more info", "popover"],
  ["clicking an avatar opens a tiny card with their details", "popover"],
  ["little window attached to a button", "popover"],
  ["hiding extra settings so the form is not overwhelming", "progressive-disclosure"],
  ["reveal more fields only when they are needed", "progressive-disclosure"],
  ["simple at first and more options later", "progressive-disclosure"],
  ["joined buttons where you pick one", "segmented-control"],
  ["toggle between map and list", "segmented-control"],
  ["row of buttons and just one is selected", "segmented-control"],
  ["numbered circles that show which step of the checkout you are on", "step-indicator"],
  ["progress through a multi page form", "step-indicator"],
  ["bar showing which stages are finished", "step-indicator"],
  ["make the title bigger so people see it first", "visual-hierarchy"],
  ["nothing stands out on my page", "visual-hierarchy"],
  ["guide the eye to what matters most", "visual-hierarchy"],
  ["ring around the thing I tabbed to", "focus-indicator"],
  ["highlight showing which link is selected with the keyboard", "focus-indicator"],
  ["glowing edge on an input when you tab into it", "focus-indicator"],
];

// Made-up words, signs, and words that say nothing by themselves.
export const NONSENSE = [
  "asdf qwer zxcv",
  "flurb wobbleton zindle",
  "xyzzy",
  "lorem ipsum dolor sit amet",
  "???",
  "what is it that you have there",
];

// Known limit: a real sentence about something else can still find a term, when a
// word of it also means something on a page. "change" is like "switch", and "New" is
// in "new users". Asking for more matching words would stop that, but would also miss
// terms that people need. So no result is required here.
export const ABOUT_SOMETHING_ELSE = [
  "how do I change a bicycle tire",
  "train from Boston to New York",
  "recipe for tomato soup",
  "weather in Paris tomorrow",
  "best football players of all time",
];

// Common, correctly spelled words of web pages, listed before the rule for typos was
// written. None may be taken for another word.
export const WEB_WORDS = `
  modal hover chart order table footer image price login header sidebar menu navbar
  carousel slider accordion tooltip dialog drawer avatar badge banner breadcrumb
  pagination caption clock round session summary upload download checkbox radio calendar
  invoice receipt basket wishlist coupon discount shipping account password username
  email logo icon font heading paragraph quote margin padding column sticky parallax
  gradient shadow animation video audio gallery thumbnail zoom rating review comment
  share follow subscribe newsletter cookie consent privacy dashboard analytics graph pie
  report export import print sort chat profile product category currency language map
  location marker countdown timer weather wizard hero landing pricing testimonial
  contact support captcha verification code token widget toolbar ribbon palette theme
  dark mode tree node spreadsheet cell editor preview draft publish archive trash folder
  file attachment emoji reaction thread mention hashtag feed story contract contrast
  orders cover lower power plane planet paste steep stop stage storage stock store trail
  trial quite quiet though thought through place plate slide slice track trace block
  black blank blink apply reply early daily embed evening string spring needle speed`.trim().split(/\s+/);

// Known limit, and there may be more: "county" looks like "country" with a letter left
// out, and "stats" loses its ending like "state" does.
export const TAKEN_FOR_ANOTHER = ["county", "stats"];
