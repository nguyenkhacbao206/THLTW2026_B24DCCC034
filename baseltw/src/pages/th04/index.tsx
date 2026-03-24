import { Tabs, Card } from 'antd';
import SoVanBangComponent from './SoVanBang';
import QuyetDinhComponent from './QuyetDinh';
import CauHinhPhuLucComponent from './CauHinhPhuLuc';
import ThongTinVanBangComponent from './ThongTinVanBang';
import TraCuuComponent from './TraCuu';

const { TabPane } = Tabs;

const GraduationManagement = () => {
  return (
    <Card title="Quản lý Văn bằng tốt nghiệp">
      <Tabs defaultActiveKey="so-van-bang">
        <TabPane tab="Quản lý sổ văn bằng" key="so-van-bang">
          <SoVanBangComponent />
        </TabPane>
        <TabPane tab="Quyết định tốt nghiệp" key="quyet-dinh">
          <QuyetDinhComponent />
        </TabPane>
        <TabPane tab="Cấu hình biểu mẫu phụ lục" key="cau-hinh-bieu-mau">
          <CauHinhPhuLucComponent />
        </TabPane>
        <TabPane tab="Thông tin văn bằng" key="thong-tin-van-bang">
          <ThongTinVanBangComponent />
        </TabPane>
        <TabPane tab="Tra cứu văn bằng" key="tra-cuu">
          <TraCuuComponent />
        </TabPane>
      </Tabs>
    </Card>
  );
};

export default GraduationManagement;
