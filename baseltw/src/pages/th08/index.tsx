import React from 'react';
import { Tabs, Card } from 'antd';
import {
  DashboardOutlined,
  HistoryOutlined,
  HeartOutlined,
  FlagOutlined,
  ReadOutlined,
} from '@ant-design/icons';
import Dashboard from '@/pages/th08/Dashboard';
import WorkoutLog from '@/pages/th08/WorkoutLog';
import HealthLog from '@/pages/th08/HealthLog';
import GoalManagement from '@/pages/th08/GoalManagement';
import ExerciseLibrary from '@/pages/th08/ExerciseLibrary';

const { TabPane } = Tabs;

const TH08Page: React.FC = () => {
  return (
    <div style={{ background: '#f0f2f5', minHeight: '100vh', padding: '24px' }}>
      <Card bordered={false} bodyStyle={{ padding: '0 24px 24px 24px' }}>
        <Tabs defaultActiveKey="dashboard" size="large" animated={{ inkBar: true, tabPane: true }}>
          <TabPane
            tab={
              <span>
                <DashboardOutlined />
                Dashboard
              </span>
            }
            key="dashboard"
          >
            <Dashboard />
          </TabPane>
          <TabPane
            tab={
              <span>
                <HistoryOutlined />
                Nhật ký tập luyện
              </span>
            }
            key="workouts"
          >
            <WorkoutLog />
          </TabPane>
          <TabPane
            tab={
              <span>
                <HeartOutlined />
                Chỉ số sức khỏe
              </span>
            }
            key="health"
          >
            <HealthLog />
          </TabPane>
          <TabPane
            tab={
              <span>
                <FlagOutlined />
                Mục tiêu
              </span>
            }
            key="goals"
          >
            <GoalManagement />
          </TabPane>
          <TabPane
            tab={
              <span>
                <ReadOutlined />
                Thư viện bài tập
              </span>
            }
            key="exercises"
          >
            <ExerciseLibrary />
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default TH08Page;
