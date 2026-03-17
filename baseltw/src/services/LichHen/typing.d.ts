declare module LichHen {
    export interface NhanVien {
        id: string;
        hoTen: string;
        anhDaiDien?: string;
        gioiHanKhach: number; // số khách giới hạn/ngày
        lichLamViec: { [key: number]: string[] }; // ví dụ: { 5: ["09:00", "17:00"] } - Thứ 6 từ 9h đến 17h
        danhSachDichVu: string[]; // ID các dịch vụ nhân viên có thể làm
        diemDanhGia?: number;
    }

    export interface DichVu {
        id: string;
        tenDichVu: string;
        gia: number;
        thoiGianThucHien: number; // phút
        moTa?: string;
    }

    export interface Appointment {
        id: string;
        khachHangId: string;
        tenKhachHang: string;
        nhanVienId: string;
        dichVuId: string;
        ngay: string; // YYYY-MM-DD
        thoiGianBatDau: string; // HH:mm
        thoiGianKetThuc: string; // HH:mm
        trangThai: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
        ngayTao: string;
    }

    export interface DanhGia {
        id: string;
        appointmentId: string;
        nhanVienId: string;
        soSao: number; // 1-5
        binhLuan: string;
        phanHoi?: string;
        tenKhachHang: string;
        ngayTao: string;
    }
}
