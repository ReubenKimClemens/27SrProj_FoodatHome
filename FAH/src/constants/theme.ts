// Design tokens ported from the web app (26JrProj_FoodAtHome src/lib/styles).

export const Colors = {
  textDefault: "#444955",
  textSecondary: "#737780",
  textBrandSecondary: "#A07AD9",
  textOnAction: "#FFFFFF",
  textDanger: "#FF0000",
  bgPagePrimary: "#FCFBFA",
  bgPageSecondary: "#FFFFFF",
  brandPrimary: "#0FA376",
  brandPrimaryLight: "#E7F6F1",
  warning: "#FF9040",
  warningLight: "#FFF0E5",
  borderSecondary: "#DADBDD",
  progressTrack: "rgba(120, 120, 120, 0.20)",
  // FaH Design System (Figma). Names follow the Figma variables they come from.
  textPrimary: "#1C1A17", // text/primary
  textMuted: "#6B6963", // text/secondary
  textFaint: "#83807A", // border/strong, also small print
  bgPage: "#FAF9F7", // bg/page
  borderDefault: "#E7E4DF", // border/default
  borderFocus: "#457E3B", // border/focus
  buttonPrimary: "#0B8442", // brand/button on primary pill buttons
  brandTint: "#E1F3DE", // brand/tint
  bgSubtle: "#EEECE6", // bg/subtle
  chipRest: "rgba(28, 26, 23, 0.04)", // state/rest
  stepRest: "rgba(28, 26, 23, 0.12)", // alpha/ink-12
  brandButton: "#457E3B", // brand/button
  brandText: "#0B8442", // brand/text
  brandTintText: "#2E5627", // brand/tint-text
  iconBrand: "#386A30", // icon/brand
  iconPrimary: "#1C1A17", // icon/primary
  accentOrange: "#BC6314", // support/accent
  errorBg: "#FFF2F0", // red/50
  errorText: "#963A34", // error/text
  progressTrackBrand: "#E1F3DE", // progress-bar/track
  homeHeaderBg: "#EEFBF0",
  budgetBg: "#F2EDFB",
  budgetText: "#835EC0",
  budgetTrack: "#DBDBDB",
  tabSelection: "rgba(69, 126, 59, 0.10)", // brand/button at 10%
  scrim: "rgba(28, 26, 23, 0.55)", // text/primary at 55%
  scrimOnPage: "#817F7D", // scrim over bgPagePrimary, for the area around the nav bar
  brandTintBg: "#E1F3DE", // selected filter chips
  warningBg: "#FCF0D2", // "expiring soon" badge
  warningText: "#7A5A0B",
  chipBg: "#F2F1EF", // unselected chips and the filter button
  toastBg: "#1C1A17",
};

export const Fonts = {
  quicksandBold: "Quicksand_700Bold",
  nunitoMedium: "Nunito_500Medium",
  nunitoBold: "Nunito_700Bold",
};

export const Typography = {
  titleXl: { fontFamily: Fonts.quicksandBold, fontSize: 32, lineHeight: 40 },
  titleLg: { fontFamily: Fonts.quicksandBold, fontSize: 24, lineHeight: 32 },
  titleMd: { fontFamily: Fonts.quicksandBold, fontSize: 20, lineHeight: 24 },
  titleSm: { fontFamily: Fonts.nunitoBold, fontSize: 18, lineHeight: 24 },
  button: { fontFamily: Fonts.quicksandBold, fontSize: 18, lineHeight: 24 },
  bodyLg: { fontFamily: Fonts.nunitoMedium, fontSize: 20, lineHeight: 24 },
  bodyLgBold: { fontFamily: Fonts.nunitoBold, fontSize: 20, lineHeight: 24 },
  bodyMd: { fontFamily: Fonts.nunitoMedium, fontSize: 16, lineHeight: 20 },
  bodyMdBold: { fontFamily: Fonts.nunitoBold, fontSize: 16, lineHeight: 20 },
  bodySm: { fontFamily: Fonts.nunitoMedium, fontSize: 14, lineHeight: 16 },
  bodySmBold: { fontFamily: Fonts.nunitoBold, fontSize: 14, lineHeight: 16 },
  bodyXsm: { fontFamily: Fonts.nunitoMedium, fontSize: 12, lineHeight: 16 },
  bodyXsmBold: { fontFamily: Fonts.nunitoBold, fontSize: 12, lineHeight: 16 },
};

export const Layout = {
  pagePadding: 24,
  sectionGap: 24,
};

export const Shadows = {
  card: "0px 1px 4px rgba(12, 12, 13, 0.05), 0px 1px 4px rgba(12, 12, 13, 0.10)",
  navBar: "0px -1px 4px rgba(0, 0, 0, 0.1), 0px -1px 2px rgba(0, 0, 0, 0.06)",
  tabBar: "0px 8px 41px rgba(0, 0, 0, 0.12)",
  tabPlus: "0px 2px 8px -2px rgba(13, 18, 18, 0.05), 0px 1px 2px rgba(13, 18, 18, 0.1)",
};
