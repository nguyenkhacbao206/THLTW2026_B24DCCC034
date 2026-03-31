import { Tabs, Card } from 'antd';
import { TrophyOutlined, FormOutlined, TeamOutlined, BarChartOutlined } from '@ant-design/icons';
import CauLacBoComponent from './CauLacBo';
import DangKyThanhVienComponent from './DangKyThanhVien';
import ThanhVienCLBComponent from './ThanhVienCLB';
import ThongKeComponent from './ThongKe';

const { TabPane } = Tabs;

const ClubManagement = () => {
  return (
    <Card title="Quản lý Câu lạc bộ - BTTH05" bodyStyle={{ padding: '16px' }}>
      <Tabs defaultActiveKey="cau-lac-bo" type="card">
        <TabPane
          tab={
            <span>
              <TrophyOutlined /> Câu lạc bộ
            </span>
          }
          key="cau-lac-bo"
        >
          <CauLacBoComponent />
        </TabPane>
        <TabPane
          tab={
            <span>
              <FormOutlined /> Đơn đăng ký
            </span>
          }
          key="dang-ky"
        >
          <DangKyThanhVienComponent />
        </TabPane>
        <TabPane
          tab={
            <span>
              <TeamOutlined /> Thành viên CLB
            </span>
          }
          key="thanh-vien"
        >
          <ThanhVienCLBComponent />
        </TabPane>
        <TabPane
          tab={
            <span>
              <BarChartOutlined /> Báo cáo & Thống kê
            </span>
          }
          key="thong-ke"
        >
          <ThongKeComponent />
        </TabPane>
      </Tabs>
    </Card>
  );
};

export default ClubManagement;
