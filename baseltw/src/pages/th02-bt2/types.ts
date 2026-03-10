export interface KnowledgeBlock {
	id: string;
	name: string;
}

export interface Subject {
	code: string;
	name: string;
	credits: number;
}

export interface Question {
	id: string;
	subjectCode: string;
	content: string;
	difficulty: 'Dễ' | 'Trung bình' | 'Khó' | 'Rất khó';
	knowledgeBlockId: string;
}

export interface ExamStructureItem {
	difficulty: 'Dễ' | 'Trung bình' | 'Khó' | 'Rất khó';
	knowledgeBlockId: string;
	count: number;
}

export interface ExamStructure {
	id: string;
	name: string;
	subjectCode: string;
	items: ExamStructureItem[];
}

export interface Exam {
	id: string;
	name: string;
	subjectCode: string;
	questions: Question[];
	createdAt: string;
}

export type ModalType = 'block' | 'subject' | 'question' | 'structure' | 'viewExam' | null;
