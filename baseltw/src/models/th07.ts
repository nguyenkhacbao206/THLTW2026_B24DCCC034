import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';

export namespace TH07 {
  export interface Tag {
    id: string;
    name: string;
  }

  export interface Post {
    id: string;
    title: string;
    slug: string;
    summary: string;
    content: string;
    thumbnail: string;
    tags: string[]; // Tag IDs
    status: 'draft' | 'published';
    views: number;
    author: string;
    createdAt: string;
  }

  export interface Author {
    name: string;
    avatar: string;
    bio: string;
    skills: string[];
    socials: {
      facebook?: string;
      github?: string;
      linkedin?: string;
    };
  }
}

const DEFAULT_TAGS: TH07.Tag[] = [
  { id: '1', name: 'React' },
  { id: '2', name: 'Ant Design' },
  // { id: '3', name: 'UmiJS' },
  { id: '4', name: 'TypeScript' },
  { id: '5', name: 'Web Development' },
];

const DEFAULT_POSTS: TH07.Post[] = [
  {
    id: '1',
    title: 'Học React cùng Ant Design Pro',
    slug: 'hoc-react-cung-ant-design-pro',
    summary: 'Tìm hiểu cách xây dựng ứng dụng chuyên nghiệp với React và bộ thư viện Ant Design Pro.',
    content: '# Học React cùng Ant Design Pro\n\nReact là một thư viện JavaScript tuyệt vời...\n\n### Tại sao chọn Ant Design?\n- Giao diện đẹp\n- Nhiều component\n- Cộng đồng lớn',
    thumbnail: 'https://upload.wikimedia.org/wikipedia/commons/a/a7/React-icon.svg',
    tags: ['1', '2'],
    status: 'published',
    views: 120,
    author: 'Nguyễn Khắc Bảo',
    createdAt: '2026-04-20T10:00:00Z',
  },
  {
    id: '2',
    title: 'Làm chủ TypeScript trong 30 ngày',
    slug: 'lam-chu-typescript-trong-30-ngay',
    summary: 'Hướng dẫn chi tiết từ cơ bản đến nâng cao về TypeScript cho người mới bắt đầu.',
    content: '# TypeScript Cơ Bản\n\nTypeScript giúp code của bạn an toàn hơn với static typing.',
    thumbnail: 'https://tse3.mm.bing.net/th/id/OIP.QzAryZDo_oLcQqbTlk8N1wHaHa?pid=Api&P=0&h=180',
    tags: ['4'],
    status: 'published',
    views: 85,
    author: 'Admin',
    createdAt: '2026-04-21T08:00:00Z',
  },
];

const AUTHOR_INFO: TH07.Author = {
  name: 'Nguyễn Khắc Bảo',
  avatar: 'https://joeschmoe.io/api/v1/random',
  bio: 'Một nhà phát triển web đam mê xây dựng những ứng dụng tuyệt vời và chia sẻ kiến thức với cộng đồng.',
  skills: ['React', 'TypeScript', 'Node.js', 'Ant Design', 'Java'],
  socials: {
    github: 'https://github.com/nguyenkhacbao206',
    facebook: 'https://www.facebook.com/khac.bao.111346',
    linkedin: 'https://www.linkedin.com/in/b%E1%BA%A3o-kh%E1%BA%AFc-432b65353/',
  },
};

const useTH07Model = () => {
  const [posts, setPosts] = useState<TH07.Post[]>([]);
  const [tags, setTags] = useState<TH07.Tag[]>([]);
  const [author] = useState<TH07.Author>(AUTHOR_INFO);

  const getData = useCallback(() => {
    let savedPosts: TH07.Post[] = JSON.parse(localStorage.getItem('th07_posts') || '[]');
    let savedTags: TH07.Tag[] = JSON.parse(localStorage.getItem('th07_tags') || '[]');

    // Tự động cập nhật bài viết mặc định nếu có thay đổi trong code (dựa trên ID)
    if (savedPosts.length > 0) {
      savedPosts = savedPosts.map(p => {
        const def = DEFAULT_POSTS.find(dp => dp.id === p.id);
        if (def && (def.thumbnail !== p.thumbnail || def.title !== p.title)) {
          return { ...p, ...def };
        }
        return p;
      });
      localStorage.setItem('th07_posts', JSON.stringify(savedPosts));
    }

    // Tự động cập nhật danh sách thẻ mặc định
    if (savedTags.length > 0) {
      // Chỉ giữ lại những thẻ mặc định hiện đang có trong code, 
      // hoặc những thẻ mới mà người dùng đã tự thêm (ID không trùng với list mặc định cũ)
      const defaultIds = ['1', '2', '3', '4', '5']; // Các ID mặc định ban đầu
      const currentDefaultIds = DEFAULT_TAGS.map(t => t.id);
      
      savedTags = savedTags.filter(t => {
        if (defaultIds.includes(t.id)) {
          return currentDefaultIds.includes(t.id);
        }
        return true; // Giữ lại thẻ do người dùng tự tạo
      });
      localStorage.setItem('th07_tags', JSON.stringify(savedTags));
    }

    if (savedPosts.length === 0 && localStorage.getItem('th07_initialized') !== 'true') {
      setPosts(DEFAULT_POSTS);
      setTags(DEFAULT_TAGS);
      localStorage.setItem('th07_posts', JSON.stringify(DEFAULT_POSTS));
      localStorage.setItem('th07_tags', JSON.stringify(DEFAULT_TAGS));
      localStorage.setItem('th07_initialized', 'true');
    } else {
      setPosts(savedPosts);
      setTags(savedTags);
    }
  }, []);


  useEffect(() => {
    getData();
  }, [getData]);

  const savePosts = (newPosts: TH07.Post[]) => {
    localStorage.setItem('th07_posts', JSON.stringify(newPosts));
    setPosts(newPosts);
  };

  const saveTags = (newTags: TH07.Tag[]) => {
    localStorage.setItem('th07_tags', JSON.stringify(newTags));
    setTags(newTags);
  };

  const incrementView = (postId: string) => {
    const newPosts = posts.map((p) => (p.id === postId ? { ...p, views: (p.views || 0) + 1 } : p));
    savePosts(newPosts);
  };

  return {
    posts,
    tags,
    author,
    setPosts: savePosts,
    setTags: saveTags,
    incrementView,
    refresh: getData,
  };
};

export type TH07ModelType = ReturnType<typeof useTH07Model>;

export default useTH07Model;

