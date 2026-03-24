declare namespace TH04 {
  export interface SoVanBang {
    id: string;
    nam: number;
    tenSo: string;
    soVaoSoHienTai: number;
  }

  export interface QuyetDinh {
    id: string;
    soQD: string;
    ngayBanHanh: string;
    trichYeu: string;
    soVanBangId: string;
    luotTraCuu: number;
  }

  export interface TruongThongTin {
    id: string;
    ten: string;
    kieuDuLieu: 'String' | 'Number' | 'Date';
  }

  export interface ThongTinVanBang {
    id: string;
    soVaoSo: number;
    soHieuVanBang: string;
    maSinhVien: string;
    hoTen: string;
    ngaySinh: string;
    quyetDinhId: string;
    duLieuPhuLuc: Record<string, any>;
  }
}
