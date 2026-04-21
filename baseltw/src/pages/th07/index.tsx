import React from 'react';
import { Tabs, Layout } from 'antd';
import { 
  HomeOutlined, 
  FileTextOutlined, 
  TagsOutlined, 
  UserOutlined 
} from '@ant-design/icons';
import Home from './Home';
import AdminPosts from './AdminPosts';
import AdminTags from './AdminTags';
import About from './About';

const { Content } = Layout;
const { TabPane } = Tabs;

const TH07Page: React.FC = () => {
  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Content style={{ padding: '24px' }}>
        <div style={{ background: '#fff', padding: '24px', borderRadius: 16, minHeight: 'calc(100vh - 80px)' }}>
          <Tabs 
            defaultActiveKey="home" 
            centered 
            type="line" 
            size="large"
            style={{ marginBottom: 32 }}
          >
            <TabPane
              tab={
                <span>
                  <HomeOutlined />
                  Trang chủ
                </span>
              }
              key="home"
            >
              <Home />
            </TabPane>
            
            <TabPane
              tab={
                <span>
                  <FileTextOutlined />
                  Quản lý bài viết
                </span>
              }
              key="posts"
            >
              <AdminPosts />
            </TabPane>

            <TabPane
              tab={
                <span>
                  <TagsOutlined />
                  Quản lý thẻ
                </span>
              }
              key="tags"
            >
              <AdminTags />
            </TabPane>

            <TabPane
              tab={
                <span>
                  <UserOutlined />
                  Giới thiệu
                </span>
              }
              key="about"
            >
              <About />
            </TabPane>
          </Tabs>
        </div>
      </Content>
    </Layout>
  );
};

export default TH07Page;
