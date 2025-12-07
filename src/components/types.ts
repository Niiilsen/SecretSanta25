export interface GiftData {
  targetName: string;
  passcode: string;
  aboutMe: string;
  likes: string;
  dislikes: string;
  otherGeneral: string;
  favMovies: string;
  favSeries: string;
  favSnacks: string;
  favDrinks: string;
  favCandy: string;
  favOther: string;
}

export interface ModalState {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm?: () => void;
  confirmLabel?: string;
  isAlertOnly?: boolean;
}

