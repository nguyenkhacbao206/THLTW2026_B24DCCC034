import React, { useEffect, useMemo } from 'react';
import { Card, Button, Typography, Space, Tag, Empty, Avatar, Divider, Row, Col } from 'antd';
import { ArrowLeftOutlined, EyeOutlined, CalendarOutlined, UserOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import moment from 'moment';
import { TH07, TH07ModelType } from '@/models/th07';

const { Title, Paragraph, Text } = Typography;

interface PostDetailProps {
  postId: string;
  onBack: () => void;
  onSelectPost: (id: string) => void;
}

const PostDetail: React.FC<PostDetailProps> = ({ postId, onBack, onSelectPost }) => {
  const { posts, tags, incrementView } = useModel('th07') as unknown as TH07ModelType;

  const post = useMemo(() => (posts as TH07.Post[]).find(p => p.id === postId), [posts, postId]);



  useEffect(() => {
    if (post) {
      incrementView(post.id);
      window.scrollTo(0, 0);
    }
  }, [postId]);

  const relatedPosts = useMemo(() => {
    if (!post) return [];
    return (posts as TH07.Post[]).filter(p =>
      p.id !== post.id &&
      p.status === 'published' &&
      p.tags.some(tagId => post.tags.includes(tagId))
    ).slice(0, 3);
  }, [post, posts]);


  if (!post) return <Empty description="Không tìm thấy bài viết" />;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', paddingBottom: 40 }}>
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={onBack}
        style={{ marginBottom: 16 }}
      >
        Quay lại danh sách
      </Button>

      <Card bordered={false} style={{ borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <img
          src={post.thumbnail}
          alt={post.title}
          style={{ width: '100%', height: 400, objectFit: 'cover' }}
        />

        <div style={{ padding: '24px 40px' }}>
          <Title level={1} style={{ marginBottom: 16 }}>{post.title}</Title>

          <Space split={<Divider type="vertical" />} wrap style={{ marginBottom: 24, color: '#8c8c8c' }}>
            <Space><UserOutlined /> {post.author}</Space>
            <Space><CalendarOutlined /> {moment(post.createdAt).format('DD/MM/YYYY')}</Space>
            <Space><EyeOutlined /> {post.views} lượt xem</Space>
          </Space>

          <div style={{ marginBottom: 32 }}>
            {post.tags.map(tagId => {
              const tag = (tags as TH07.Tag[]).find(t => t.id === tagId);
              return tag ? <Tag key={tagId} color="blue">{tag.name}</Tag> : null;
            })}

          </div>

          <div className="markdown-content" style={{ fontSize: 17, lineHeight: 1.8 }}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {post.content}
            </ReactMarkdown>
          </div>

          <Divider style={{ marginTop: 48 }} />

          <Title level={3}>Bài viết liên quan</Title>
          <Row gutter={[16, 16]}>
            {relatedPosts.length > 0 ? (
              relatedPosts.map(rp => (
                <Col xs={24} sm={8} key={rp.id}>
                  <Card
                    hoverable
                    cover={<img alt={rp.title} src={rp.thumbnail} style={{ height: 120, objectFit: 'cover' }} />}
                    onClick={() => onSelectPost(rp.id)}
                    bodyStyle={{ padding: 12 }}
                  >
                    <Card.Meta title={rp.title} style={{ fontSize: 14 }} />
                  </Card>
                </Col>
              ))
            ) : (
              <Col span={24}><Text type="secondary">Không có bài viết liên quan.</Text></Col>
            )}
          </Row>
        </div>
      </Card>
    </div>
  );
};

export default PostDetail;
