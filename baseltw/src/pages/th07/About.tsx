import React from 'react';
import { Card, Avatar, Tag, Space, Typography, Divider, Row, Col } from 'antd';
import { GithubOutlined, FacebookOutlined, LinkedinOutlined, UserOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import { TH07, TH07ModelType } from '@/models/th07';

const { Title, Paragraph, Text } = Typography;

const About: React.FC = () => {
  const { author } = useModel('th07' as any) as unknown as TH07ModelType;



  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px' }}>
      <Card bordered={false} className="about-card" style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Avatar size={120} src={author.avatar} icon={<UserOutlined />} style={{ border: '4px solid #1890ff' }} />
          <Title level={2} style={{ marginTop: 16 }}>{author.name}</Title>
          <Text type="secondary">web Developer</Text>
        </div>

        <Divider>Tiểu sử</Divider>
        <Paragraph style={{ textAlign: 'center', fontSize: 16 }}>
          {author.bio}
        </Paragraph>

        <Divider>Kỹ năng</Divider>
        <div style={{ textAlign: 'center' }}>
          <Space wrap>
            {author.skills.map(skill => (
              <Tag key={skill} color="blue" style={{ padding: '4px 12px', borderRadius: 12 }}>
                {skill}
              </Tag>
            ))}
          </Space>
        </div>

        <Divider>Liên kết mạng xã hội</Divider>
        <Row justify="center" gutter={32}>
          {author.socials.github && (
            <Col>
              <a href={author.socials.github} target="_blank" rel="noreferrer">
                <Space direction="vertical" align="center">
                  <GithubOutlined style={{ fontSize: 32, color: '#000' }} />
                  <Text>GitHub</Text>
                </Space>
              </a>
            </Col>
          )}
          {author.socials.facebook && (
            <Col>
              <a href={author.socials.facebook} target="_blank" rel="noreferrer">
                <Space direction="vertical" align="center">
                  <FacebookOutlined style={{ fontSize: 32, color: '#1877f2' }} />
                  <Text>Facebook</Text>
                </Space>
              </a>
            </Col>
          )}
          {author.socials.linkedin && (
            <Col>
              <a href={author.socials.linkedin} target="_blank" rel="noreferrer">
                <Space direction="vertical" align="center">
                  <LinkedinOutlined style={{ fontSize: 32, color: '#0a66c2' }} />
                  <Text>LinkedIn</Text>
                </Space>
              </a>
            </Col>
          )}
        </Row>
      </Card>
    </div>
  );
};

export default About;
