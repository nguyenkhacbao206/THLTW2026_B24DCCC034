import React, { useState, useMemo, useEffect } from 'react';
import { Row, Col, Card, Avatar, Tag, Input, Typography, Pagination, Space, Empty, Spin } from 'antd';
import { SearchOutlined, CalendarOutlined, UserOutlined, EyeOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import debounce from 'lodash/debounce';
import moment from 'moment';
import { TH07, TH07ModelType } from '@/models/th07';
import PostDetail from './PostDetail';

const { Title, Paragraph, Text } = Typography;

const Home: React.FC = () => {
  const { posts, tags } = useModel('th07' as any) as unknown as TH07ModelType;


  const [searchText, setSearchText] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pageSize = 9;

  const handleSearch = useMemo(
    () => debounce((value: string) => {
      setSearchText(value);
      setCurrentPage(1);
    }, 300),
    []
  );

  const filteredPosts = useMemo(() => {
    return (posts as TH07.Post[]).filter(p => {
      const isPublished = p.status === 'published';
      const matchesSearch = p.title.toLowerCase().includes(searchText.toLowerCase()) ||
        p.summary.toLowerCase().includes(searchText.toLowerCase());
      const matchesTag = !selectedTag || p.tags.includes(selectedTag);
      return isPublished && matchesSearch && matchesTag;
    });
  }, [posts, searchText, selectedTag]);


  const paginatedPosts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredPosts.slice(start, start + pageSize);
  }, [filteredPosts, currentPage]);

  if (selectedPostId) {
    return (
      <PostDetail
        postId={selectedPostId}
        onBack={() => setSelectedPostId(null)}
        onSelectPost={(id) => setSelectedPostId(id)}
      />
    );
  }

  return (
    <div style={{ padding: '0 16px' }}>
      <div style={{ textAlign: 'center', marginBottom: 40, marginTop: 20 }}>
        <Title level={1}>Blog Cá Nhân</Title>
        <Paragraph type="secondary" style={{ fontSize: 18 }}>
          Chia sẻ kiến thức, kinh nghiệm và những điều thú vị về công nghệ.
        </Paragraph>

        <div style={{ maxWidth: 600, margin: '24px auto' }}>
          <Input
            size="large"
            placeholder="Tìm kiếm bài viết..."
            prefix={<SearchOutlined />}
            onChange={(e) => handleSearch(e.target.value)}
            style={{ borderRadius: 25, height: 50, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
          />
        </div>

        <Space wrap size={[8, 16]} style={{ marginTop: 16 }}>
          <Tag.CheckableTag
            checked={!selectedTag}
            onChange={() => { setSelectedTag(null); setCurrentPage(1); }}
            style={{ padding: '4px 12px', fontSize: 14, borderRadius: 15 }}
          >
            Tất cả
          </Tag.CheckableTag>
          {tags.map(tag => (
            <Tag.CheckableTag
              key={tag.id}
              checked={selectedTag === tag.id}
              onChange={(checked) => { setSelectedTag(checked ? tag.id : null); setCurrentPage(1); }}
              style={{ padding: '4px 12px', fontSize: 14, borderRadius: 15 }}
            >
              {tag.name}
            </Tag.CheckableTag>
          ))}
        </Space>
      </div>

      <Row gutter={[24, 24]}>
        {paginatedPosts.length > 0 ? (
          paginatedPosts.map(post => (
            <Col xs={24} sm={12} lg={8} key={post.id}>
              <Card
                hoverable
                className="blog-card"
                style={{ borderRadius: 12, overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}
                cover={
                  <img
                    alt={post.title}
                    src={post.thumbnail}
                    style={{ height: 200, objectFit: 'cover' }}
                  />
                }
                onClick={() => setSelectedPostId(post.id)}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ marginBottom: 8 }}>
                    {post.tags.slice(0, 2).map(tagId => {
                      const tag = tags.find(t => t.id === tagId);
                      return tag ? <Tag key={tagId} color="blue" style={{ borderRadius: 4 }}>{tag.name}</Tag> : null;
                    })}
                  </div>
                  <Title level={4} style={{ marginBottom: 12, height: 56, overflow: 'hidden' }}>{post.title}</Title>
                  <Paragraph type="secondary" ellipsis={{ rows: 2 }} style={{ marginBottom: 16 }}>
                    {post.summary}
                  </Paragraph>
                </div>

                <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
                  <Row justify="space-between" align="middle" style={{ color: '#8c8c8c', fontSize: 12 }}>
                    <Col>
                      <Space><CalendarOutlined /> {moment(post.createdAt).format('DD/MM/YYYY')}</Space>
                    </Col>
                    <Col>
                      <Space><EyeOutlined /> {post.views}</Space>
                    </Col>
                  </Row>
                </div>
              </Card>
            </Col>
          ))
        ) : (
          <Col span={24}>
            <Empty description="Không tìm thấy bài viết nào phù hợp." />
          </Col>
        )}
      </Row>

      {filteredPosts.length > pageSize && (
        <div style={{ textAlign: 'center', marginTop: 40, marginBottom: 40 }}>
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={filteredPosts.length}
            onChange={(page) => {
              setCurrentPage(page);
              window.scrollTo({ top: 300, behavior: 'smooth' });
            }}
          />
        </div>
      )}
    </div>
  );
};

export default Home;
