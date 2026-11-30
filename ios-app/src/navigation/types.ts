import type { NavigatorScreenParams } from '@react-navigation/native';

export type HomeStackParamList = { HomeMain: undefined };
export type TimeOffStackParamList = { TimeOffMain: undefined };
export type BenefitsStackParamList = { BenefitsMain: undefined };
export type DirectoryStackParamList = { DirectoryMain: undefined };

export type MyspStackParamList = {
  Login: undefined;
  Dashboard: undefined;
  Claims: undefined;
  ClaimDetail: { id: string };
  Coverage: undefined;
  IdCards: undefined;
  FindCare: undefined;
  Pharmacy: undefined;
};

export type RootTabParamList = {
  Home: NavigatorScreenParams<HomeStackParamList>;
  TimeOff: NavigatorScreenParams<TimeOffStackParamList>;
  Benefits: NavigatorScreenParams<BenefitsStackParamList>;
  Directory: NavigatorScreenParams<DirectoryStackParamList>;
  MySP: NavigatorScreenParams<MyspStackParamList>;
};

declare global {
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootTabParamList {}
  }
}
