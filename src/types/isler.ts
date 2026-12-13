export type AsamaTipi =
  | "BEKLIYOR"
  | "DEVAM_EDIYOR"
  | "TAMAMLANDI"
  | "TESLIM_EDILDI"
  | "IPTAL";

export type IsNotItem = {
  id: string;
  metin: string;
  tarih: string;
};

export type IsFotoItem = {
  id: string;
  key: string;
  tip?: string;
};

export type IsOdemeItem = {
  id: string;
  tutar: number;
  tarih: string;
  notlar: string | null;
};

export interface IsDetay {
  id: string;
  baslik: string;
  asama: AsamaTipi;
  musteriId?: string | null;
  aracId?: string | null;
  musteriAd?: string;
  musteri?: string;
  telefon?: string | null;
  plaka?: string | null;
  markaModel?: string | null;
  tahminiTutar?: number | null;
  gercekTutar?: number | null;
  km?: number | null;
  aciklama?: string | null;
  odemeler?: IsOdemeItem[];
  notlar: IsNotItem[];
  fotolar?: IsFotoItem[];
  takipToken?: string | null;
  sonrakiBakimTarihi?: string | null;
  saat?: string;
  tarih?: string;
}
