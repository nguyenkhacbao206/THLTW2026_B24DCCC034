import { useState } from 'react';

export default () => {
    const [nhanVien, setNhanVien] = useState<LichHen.NhanVien[]>([]);
    const [dichVu, setDichVu] = useState<LichHen.DichVu[]>([]);
    const [lichHen, setLichHen] = useState<LichHen.Appointment[]>([]);
    const [danhGia, setDanhGia] = useState<LichHen.DanhGia[]>([]);

    const getData = () => {
        const nv = JSON.parse(localStorage.getItem('lichhen_nhanvien') || '[]');
        const dv = JSON.parse(localStorage.getItem('lichhen_dichvu') || '[]');
        const lh = JSON.parse(localStorage.getItem('lichhen_lichhen') || '[]');
        const dg = JSON.parse(localStorage.getItem('lichhen_danhgia') || '[]');
        setNhanVien(nv);
        setDichVu(dv);
        setLichHen(lh);
        setDanhGia(dg);
    };

    const saveNhanVien = (data: LichHen.NhanVien[]) => {
        localStorage.setItem('lichhen_nhanvien', JSON.stringify(data));
        setNhanVien(data);
    };

    const saveDichVu = (data: LichHen.DichVu[]) => {
        localStorage.setItem('lichhen_dichvu', JSON.stringify(data));
        setDichVu(data);
    };

    const saveLichHen = (data: LichHen.Appointment[]) => {
        localStorage.setItem('lichhen_lichhen', JSON.stringify(data));
        setLichHen(data);
    };

    const saveDanhGia = (data: LichHen.DanhGia[]) => {
        localStorage.setItem('lichhen_danhgia', JSON.stringify(data));
        setDanhGia(data);
    };

    return {
        nhanVien,
        dichVu,
        lichHen,
        danhGia,
        getData,
        saveNhanVien,
        saveDichVu,
        saveLichHen,
        saveDanhGia,
    };
};
// trigger
