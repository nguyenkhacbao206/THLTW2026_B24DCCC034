import React from 'react';
import { Tabs } from 'antd';
import { EnvironmentOutlined, ScheduleOutlined, DollarCircleOutlined, SettingOutlined } from '@ant-design/icons';
import Explore from './Explore';
import Planner from './Planner';
import Budget from './Budget';
import Admin from './Admin';

const { TabPane } = Tabs;

const TH06Page: React.FC = () => {
  return (
    <div style={{ background: '#f0f2f5', minHeight: '100vh', padding: '16px' }}>
      <Tabs defaultActiveKey="1" centered type="card" size="large">
        <TabPane
          tab={
            <span>
              <EnvironmentOutlined />
              Khám phá
            </span>
          }
          key="1"
        >
          <Explore />
        </TabPane>
        <TabPane
          tab={
            <span>
              <ScheduleOutlined />
              Lịch trình
            </span>
          }
          key="2"
        >
          <Planner />
        </TabPane>
        <TabPane
          tab={
            <span>
              <DollarCircleOutlined />
              Ngân sách
            </span>
          }
          key="3"
        >
          <Budget />
        </TabPane>
        <TabPane
          tab={
            <span>
              <SettingOutlined />
              Quản trị
            </span>
          }
          key="4"
        >
          <Admin />
        </TabPane>
      </Tabs>
    </div>
  );
};

export default TH06Page;
