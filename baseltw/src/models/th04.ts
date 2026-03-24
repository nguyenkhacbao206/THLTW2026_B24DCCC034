import { useState, useCallback } from 'react';

export default () => {
  const [soVanBangs, setSoVanBangs] = useState<TH04.SoVanBang[]>([]);
  const [quyetDinhs, setQuyetDinhs] = useState<TH04.QuyetDinh[]>([]);
  const [truongThongTins, setTruongThongTins] = useState<TH04.TruongThongTin[]>([]);
  const [vanBangs, setVanBangs] = useState<TH04.ThongTinVanBang[]>([]);

  const getData = useCallback(() => {
    const svb = JSON.parse(localStorage.getItem('th04_sovanbang') || '[]');
    const qd = JSON.parse(localStorage.getItem('th04_quyetdinh') || '[]');
    const ttt = JSON.parse(localStorage.getItem('th04_truongthongtin') || '[]');
    const vb = JSON.parse(localStorage.getItem('th04_vanbang') || '[]');
    setSoVanBangs(svb);
    setQuyetDinhs(qd);
    setTruongThongTins(ttt);
    setVanBangs(vb);
  }, []);

  const saveSoVanBangs = useCallback((data: TH04.SoVanBang[]) => {
    localStorage.setItem('th04_sovanbang', JSON.stringify(data));
    setSoVanBangs(data);
  }, []);

  const saveQuyetDinhs = useCallback((data: TH04.QuyetDinh[]) => {
    localStorage.setItem('th04_quyetdinh', JSON.stringify(data));
    setQuyetDinhs(data);
  }, []);

  const saveTruongThongTins = useCallback((data: TH04.TruongThongTin[]) => {
    localStorage.setItem('th04_truongthongtin', JSON.stringify(data));
    setTruongThongTins(data);
  }, []);

  const saveVanBangs = useCallback((data: TH04.ThongTinVanBang[]) => {
    localStorage.setItem('th04_vanbang', JSON.stringify(data));
    setVanBangs(data);
  }, []);

  return {
    soVanBangs,
    saveSoVanBangs,
    quyetDinhs,
    saveQuyetDinhs,
    truongThongTins,
    saveTruongThongTins,
    vanBangs,
    saveVanBangs,
    getData,
  };
};
