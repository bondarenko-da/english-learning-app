'use client';

import { useEffect, useState, useCallback } from 'react';

// ============ TYPES ============
interface User {
  id: string;
  name: string;
  avatar: string;
  xp: number;
  streak: number;
  totalLessons: number;
  correctAnswers: number;
  lastActive: string;
}

interface Exercise {
  id: string;
  type: 'MULTIPLE_CHOICE' | 'WORD_ORDER' | 'LISTENING' | 'TRANSLATION_INPUT' | 'MATCHING' | 'FILL_BLANKS';
  question: string;
  options?: string[];
  correctAnswer: string;
  hint?: string;
}

interface Lesson {
  id: string;
  name: string;
  description: string;
  exercises: Exercise[];
}

interface Topic {
  id: string;
  name: string;
  description: string;
  emoji: string;
  lessons: Lesson[];
}

interface LessonResult {
  lessonId: string;
  stars: number;
  completedAt: string;
}

interface GameState {
  currentExerciseIndex: number;
  correctAnswers: number;
  totalXpEarned: number;
}

// ============ CONSTANTS ============
const LEVELS = [
  { level: 1, name: 'Новичок', minXP: 0 },
  { level: 2, name: 'Ученик', minXP: 100 },
  { level: 3, name: 'Знаток', minXP: 300 },
  { level: 4, name: 'Эксперт', minXP: 600 },
  { level: 5, name: 'Мастер', minXP: 1000 },
];

const AVATARS = ['🐱', '🐰', '🦊', '🐻', '🐼', '🐨', '🦄', '🌟', '🌸', '🎀'];

const getLevelFromXP = (xp: number) => {
  let currentLevel = LEVELS[0];
  let nextLevel = LEVELS[1];
  
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXP) {
      currentLevel = LEVELS[i];
      nextLevel = LEVELS[i + 1] || LEVELS[i];
      break;
    }
  }
  
  const progress = nextLevel !== currentLevel 
    ? ((xp - currentLevel.minXP) / (nextLevel.minXP - currentLevel.minXP)) * 100
    : 100;
  
  return { level: currentLevel.level, name: currentLevel.name, progress: Math.min(progress, 100) };
};

// ============ LESSONS DATA ============
const TOPICS: Topic[] = [
  {
    id: 'family',
    name: 'Семья и друзья',
    description: 'Учи слова о семье и друзьях',
    emoji: '👨‍👩‍👧‍👦',
    lessons: [
      {
        id: 'family-1',
        name: 'Члены семьи',
        description: 'Основные слова о семье',
        exercises: [
          { id: 'f1', type: 'MULTIPLE_CHOICE', question: 'mother', options: ['мама', 'папа', 'сестра', 'брат'], correctAnswer: 'мама' },
          { id: 'f2', type: 'MULTIPLE_CHOICE', question: 'father', options: ['папа', 'мама', 'дедушка', 'бабушка'], correctAnswer: 'папа' },
          { id: 'f3', type: 'MULTIPLE_CHOICE', question: 'sister', options: ['брат', 'сестра', 'мама', 'дочь'], correctAnswer: 'сестра' },
          { id: 'f4', type: 'MULTIPLE_CHOICE', question: 'brother', options: ['сестра', 'брат', 'папа', 'сын'], correctAnswer: 'брат' },
          { id: 'f5', type: 'LISTENING', question: 'grandmother', options: ['бабушка', 'дедушка', 'мама', 'тётя'], correctAnswer: 'бабушка' },
        ]
      },
      {
        id: 'family-2',
        name: 'Предложения о семье',
        description: 'Составь предложения',
        exercises: [
          { id: 'f6', type: 'WORD_ORDER', question: JSON.stringify(['This', 'is', 'my', 'mother']), correctAnswer: 'This is my mother', hint: 'Это моя мама' },
          { id: 'f7', type: 'WORD_ORDER', question: JSON.stringify(['I', 'love', 'my', 'family']), correctAnswer: 'I love my family', hint: 'Я люблю свою семью' },
          { id: 'f8', type: 'TRANSLATION_INPUT', question: 'Это мой папа', correctAnswer: 'This is my father', hint: 'This is my...' },
          { id: 'f9', type: 'TRANSLATION_INPUT', question: 'У меня есть сестра', correctAnswer: 'I have a sister', hint: 'I have a...' },
          { id: 'f10', type: 'MULTIPLE_CHOICE', question: 'family', options: ['семья', 'друг', 'дом', 'школа'], correctAnswer: 'семья' },
        ]
      },
    ]
  },
  {
    id: 'school',
    name: 'Школа',
    description: 'Слова о школе и учёбе',
    emoji: '🏫',
    lessons: [
      {
        id: 'school-1',
        name: 'В классе',
        description: 'Предметы в классе',
        exercises: [
          { id: 's1', type: 'MULTIPLE_CHOICE', question: 'school', options: ['школа', 'класс', 'урок', 'учитель'], correctAnswer: 'школа' },
          { id: 's2', type: 'MULTIPLE_CHOICE', question: 'teacher', options: ['ученик', 'учитель', 'класс', 'книга'], correctAnswer: 'учитель' },
          { id: 's3', type: 'MULTIPLE_CHOICE', question: 'book', options: ['ручка', 'карандаш', 'книга', 'тетрадь'], correctAnswer: 'книга' },
          { id: 's4', type: 'LISTENING', question: 'homework', options: ['домашнее задание', 'урок', 'класс', 'экзамен'], correctAnswer: 'домашнее задание' },
          { id: 's5', type: 'LISTENING', question: 'student', options: ['учитель', 'студент', 'директор', 'друг'], correctAnswer: 'студент' },
        ]
      },
    ]
  },
  {
    id: 'food',
    name: 'Еда',
    description: 'Вкусные слова о еде',
    emoji: '🍕',
    lessons: [
      {
        id: 'food-1',
        name: 'Фрукты и овощи',
        description: 'Полезные продукты',
        exercises: [
          { id: 'fd1', type: 'MULTIPLE_CHOICE', question: 'apple', options: ['яблоко', 'банан', 'апельсин', 'груша'], correctAnswer: 'яблоко' },
          { id: 'fd2', type: 'MULTIPLE_CHOICE', question: 'banana', options: ['яблоко', 'банан', 'виноград', 'арбуз'], correctAnswer: 'банан' },
          { id: 'fd3', type: 'MULTIPLE_CHOICE', question: 'orange', options: ['лимон', 'мандарин', 'апельсин', 'грейпфрут'], correctAnswer: 'апельсин' },
          { id: 'fd4', type: 'LISTENING', question: 'pizza', options: ['пицца', 'бургер', 'паста', 'салат'], correctAnswer: 'пицца' },
          { id: 'fd5', type: 'MATCHING', question: JSON.stringify({ left: ['apple', 'banana', 'orange'], right: ['банан', 'апельсин', 'яблоко'] }), correctAnswer: JSON.stringify([{left: 'apple', right: 'яблоко'}, {left: 'banana', right: 'банан'}, {left: 'orange', right: 'апельсин'}]) },
        ]
      },
    ]
  },
];

// ============ STORAGE HELPERS ============
const STORAGE_KEY = 'english-app-data';

const loadData = <T,>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const saveData = <T,>(key: string, value: T): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Error saving to localStorage:', e);
  }
};

// ============ CONFETTI COMPONENT ============
const Confetti = ({ show }: { show: boolean }) => {
  if (!show) return null;
  
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {[...Array(50)].map((_, i) => (
        <div
          key={i}
          className="absolute w-3 h-3 animate-bounce"
          style={{
            backgroundColor: ['#FF69B4', '#9B59B6', '#40E0D0', '#FFD700', '#FF1493'][i % 5],
            borderRadius: i % 2 === 0 ? '50%' : '0',
            left: `${Math.random() * 100}%`,
            top: `-10%`,
            animation: `fall ${2 + Math.random() * 2}s linear ${Math.random() * 0.5}s forwards`,
          }}
        />
      ))}
      <style jsx>{`
        @keyframes fall {
          to {
            transform: translateY(110vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

// ============ MAIN APP ============
export default function EnglishLearningApp() {
  const [screen, setScreen] = useState<'home' | 'topics' | 'lessons' | 'lesson' | 'lesson-complete' | 'profile' | 'leaderboard' | 'rewards'>('home');
  const [user, setUser] = useState<User | null>(null);
  const [currentTopic, setCurrentTopic] = useState<Topic | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [gameProgress, setGameProgress] = useState<GameState>({
    currentExerciseIndex: 0,
    correctAnswers: 0,
    totalXpEarned: 0,
  });
  const [lessonResults, setLessonResults] = useState<Record<string, LessonResult>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Load data on mount
  useEffect(() => {
    const savedUser = loadData<User | null>(`${STORAGE_KEY}-user`, null);
    const savedResults = loadData<Record<string, LessonResult>>(`${STORAGE_KEY}-results`, {});
    
    if (!savedUser) {
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name: 'Студентка',
        avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
        xp: 0,
        streak: 0,
        totalLessons: 0,
        correctAnswers: 0,
        lastActive: new Date().toISOString(),
      };
      saveData(`${STORAGE_KEY}-user`, newUser);
      setUser(newUser);
    } else {
      setUser(savedUser);
    }
    
    setLessonResults(savedResults);
    setIsLoading(false);
  }, []);

  // Save user when changed
  useEffect(() => {
    if (user) {
      saveData(`${STORAGE_KEY}-user`, user);
    }
  }, [user]);

  // Save results when changed
  useEffect(() => {
    saveData(`${STORAGE_KEY}-results`, lessonResults);
  }, [lessonResults]);

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...updates });
    }
  };

  const completeLesson = (stars: number, xpEarned: number) => {
    if (!currentLesson || !user) return;
    
    const newResults = {
      ...lessonResults,
      [currentLesson.id]: {
        lessonId: currentLesson.id,
        stars,
        completedAt: new Date().toISOString(),
      },
    };
    setLessonResults(newResults);
    
    updateUser({
      xp: user.xp + xpEarned,
      totalLessons: user.totalLessons + 1,
      correctAnswers: user.correctAnswers + gameProgress.correctAnswers,
    });
    
    setScreen('lesson-complete');
  };

  // Loading screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🌸</div>
          <p className="text-purple-600 font-medium">Загружаем волшебство...</p>
        </div>
      </div>
    );
  }

  // ============ HOME SCREEN ============
  const HomeScreen = () => {
    const levelInfo = user ? getLevelFromXP(user.xp) : { level: 1, name: 'Новичок', progress: 0 };

    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4 pb-20">
        <div className="max-w-md mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-2xl shadow-lg">
                {user?.avatar || '🐱'}
              </div>
              <div>
                <p className="font-bold text-purple-800">{user?.name || 'Студентка'}</p>
                <p className="text-sm text-purple-600">{levelInfo.name}</p>
              </div>
            </div>
            <button
              onClick={() => setScreen('profile')}
              className="p-2 rounded-full hover:bg-pink-200 transition-colors"
            >
              <span className="text-2xl">👤</span>
            </button>
          </div>

          {/* XP Progress */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-purple-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">⭐</span>
                <span className="font-bold text-purple-800">{user?.xp || 0} XP</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl">🔥</span>
                <span className="font-bold text-orange-600">{user?.streak || 0}</span>
              </div>
            </div>
            <div className="w-full bg-purple-100 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-pink-500 to-purple-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${levelInfo.progress}%` }}
              />
            </div>
            <p className="text-xs text-purple-500 mt-1 text-center">
              До уровня "{LEVELS[levelInfo.level]?.name || 'Мастер'}"
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-gradient-to-br from-pink-200 to-pink-300 rounded-xl p-3 text-center shadow-md">
              <span className="text-2xl">📚</span>
              <p className="text-2xl font-bold text-pink-800">{user?.totalLessons || 0}</p>
              <p className="text-xs text-pink-700">уроков</p>
            </div>
            <div className="bg-gradient-to-br from-purple-200 to-purple-300 rounded-xl p-3 text-center shadow-md">
              <span className="text-2xl">🎯</span>
              <p className="text-2xl font-bold text-purple-800">{user?.correctAnswers || 0}</p>
              <p className="text-xs text-purple-700">правильно</p>
            </div>
            <div className="bg-gradient-to-br from-blue-200 to-blue-300 rounded-xl p-3 text-center shadow-md">
              <span className="text-2xl">🏆</span>
              <p className="text-2xl font-bold text-blue-800">{levelInfo.level}</p>
              <p className="text-xs text-blue-700">уровень</p>
            </div>
          </div>

          {/* Start Learning Button */}
          <button
            onClick={() => setScreen('topics')}
            className="w-full h-16 text-xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-2"
          >
            <span>✨</span>
            Начать учиться!
            <span>→</span>
          </button>

          {/* Bottom Navigation */}
          <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-purple-200 p-2">
            <div className="max-w-md mx-auto flex justify-around">
              <button onClick={() => setScreen('home')} className="flex flex-col items-center text-purple-600 p-2">
                <span className="text-2xl">🏠</span>
                <span className="text-xs">Главная</span>
              </button>
              <button onClick={() => setScreen('topics')} className="flex flex-col items-center text-purple-600 p-2">
                <span className="text-2xl">📚</span>
                <span className="text-xs">Темы</span>
              </button>
              <button onClick={() => setScreen('leaderboard')} className="flex flex-col items-center text-purple-600 p-2">
                <span className="text-2xl">👑</span>
                <span className="text-xs">Рейтинг</span>
              </button>
              <button onClick={() => setScreen('rewards')} className="flex flex-col items-center text-purple-600 p-2">
                <span className="text-2xl">🎁</span>
                <span className="text-xs">Награды</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ============ TOPICS SCREEN ============
  const TopicsScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4 pb-20">
      <div className="max-w-md mx-auto space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => setScreen('home')} className="p-2 rounded-full hover:bg-pink-200">
            <span className="text-2xl">←</span>
          </button>
          <h1 className="text-2xl font-bold text-purple-800">Выбери тему</h1>
        </div>

        {TOPICS.map((topic, index) => (
          <button
            key={topic.id}
            onClick={() => { setCurrentTopic(topic); setScreen('lessons'); }}
            className="w-full bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-purple-200 text-left hover:shadow-xl transition-all flex items-center gap-4"
          >
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-pink-300 to-purple-400 flex items-center justify-center text-3xl shadow-md">
              {topic.emoji}
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-purple-800">{topic.name}</h3>
              <p className="text-sm text-purple-600">{topic.description}</p>
              <p className="text-xs text-purple-500 mt-1">{topic.lessons.length} уроков</p>
            </div>
            <span className="text-2xl text-purple-400">→</span>
          </button>
        ))}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-purple-200 p-2">
        <div className="max-w-md mx-auto flex justify-around">
          <button onClick={() => setScreen('home')} className="flex flex-col items-center text-purple-600 p-2">
            <span className="text-2xl">🏠</span>
            <span className="text-xs">Главная</span>
          </button>
          <button onClick={() => setScreen('topics')} className="flex flex-col items-center text-pink-600 p-2">
            <span className="text-2xl">📚</span>
            <span className="text-xs">Темы</span>
          </button>
          <button onClick={() => setScreen('leaderboard')} className="flex flex-col items-center text-purple-600 p-2">
            <span className="text-2xl">👑</span>
            <span className="text-xs">Рейтинг</span>
          </button>
          <button onClick={() => setScreen('rewards')} className="flex flex-col items-center text-purple-600 p-2">
            <span className="text-2xl">🎁</span>
            <span className="text-xs">Награды</span>
          </button>
        </div>
      </div>
    </div>
  );

  // ============ LESSONS SCREEN ============
  const LessonsScreen = () => {
    if (!currentTopic) return null;

    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4 pb-20">
        <div className="max-w-md mx-auto space-y-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setScreen('topics')} className="p-2 rounded-full hover:bg-pink-200">
              <span className="text-2xl">←</span>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-purple-800">{currentTopic.name}</h1>
              <p className="text-sm text-purple-600">{currentTopic.description}</p>
            </div>
          </div>

          <h2 className="text-lg font-bold text-purple-800 mt-4">Уроки</h2>

          {currentTopic.lessons.map((lesson, index) => {
            const result = lessonResults[lesson.id];
            const isCompleted = !!result;

            return (
              <button
                key={lesson.id}
                onClick={() => {
                  setCurrentLesson(lesson);
                  setGameProgress({ currentExerciseIndex: 0, correctAnswers: 0, totalXpEarned: 0 });
                  setScreen('lesson');
                }}
                className="w-full bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-purple-200 text-left hover:shadow-xl transition-all flex items-center gap-4"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold shadow-md ${
                  isCompleted 
                    ? 'bg-gradient-to-br from-green-400 to-green-500 text-white' 
                    : 'bg-gradient-to-br from-pink-300 to-purple-400 text-white'
                }`}>
                  {isCompleted ? '✓' : index + 1}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-purple-800">{lesson.name}</h3>
                  <p className="text-sm text-purple-600">{lesson.description}</p>
                  <p className="text-xs text-purple-500 mt-1">{lesson.exercises.length} заданий</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {isCompleted && (
                    <div className="flex gap-1">
                      {[...Array(result.stars)].map((_, i) => (
                        <span key={i} className="text-yellow-500">⭐</span>
                      ))}
                    </div>
                  )}
                  <span className="text-2xl text-purple-400">→</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-purple-200 p-2">
          <div className="max-w-md mx-auto flex justify-around">
            <button onClick={() => setScreen('home')} className="flex flex-col items-center text-purple-600 p-2">
              <span className="text-2xl">🏠</span>
              <span className="text-xs">Главная</span>
            </button>
            <button onClick={() => setScreen('topics')} className="flex flex-col items-center text-pink-600 p-2">
              <span className="text-2xl">📚</span>
              <span className="text-xs">Темы</span>
            </button>
            <button onClick={() => setScreen('leaderboard')} className="flex flex-col items-center text-purple-600 p-2">
              <span className="text-2xl">👑</span>
              <span className="text-xs">Рейтинг</span>
            </button>
            <button onClick={() => setScreen('rewards')} className="flex flex-col items-center text-purple-600 p-2">
              <span className="text-2xl">🎁</span>
              <span className="text-xs">Награды</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ============ LESSON SCREEN ============
  const LessonScreen = () => {
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [wordOrder, setWordOrder] = useState<string[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [showHint, setShowHint] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);

    const currentExercise = currentLesson?.exercises[gameProgress.currentExerciseIndex];
    const totalExercises = currentLesson?.exercises.length || 0;

    useEffect(() => {
      if (currentExercise?.type === 'WORD_ORDER' && wordOrder.length === 0) {
        const words = JSON.parse(currentExercise.question) as string[];
        setWordOrder([...words].sort(() => Math.random() - 0.5));
      }
    }, [currentExercise, wordOrder.length]);

    const speakWord = (word: string) => {
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'en-US';
        utterance.rate = 0.8;
        speechSynthesis.speak(utterance);
      }
    };

    const checkAnswer = (answer: string) => {
      if (!currentExercise) return;
      
      setSelectedAnswer(answer);
      let correct = false;
      
      if (currentExercise.type === 'MULTIPLE_CHOICE' || currentExercise.type === 'LISTENING') {
        correct = answer === currentExercise.correctAnswer;
      } else if (currentExercise.type === 'TRANSLATION_INPUT') {
        const normalizedAnswer = answer.toLowerCase().trim();
        const normalizedCorrect = currentExercise.correctAnswer.toLowerCase().trim();
        correct = normalizedAnswer === normalizedCorrect || 
                  normalizedAnswer.includes(normalizedCorrect) ||
                  normalizedCorrect.includes(normalizedAnswer);
      } else if (currentExercise.type === 'WORD_ORDER') {
        correct = answer === currentExercise.correctAnswer;
      }
      
      setIsCorrect(correct);
      
      if (correct) {
        setGameProgress(prev => ({
          ...prev,
          correctAnswers: prev.correctAnswers + 1,
          totalXpEarned: prev.totalXpEarned + 10,
        }));
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2000);
      }
    };

    const handleNext = () => {
      if (gameProgress.currentExerciseIndex + 1 >= totalExercises) {
        const stars = gameProgress.correctAnswers >= totalExercises * 0.9 ? 3 :
                      gameProgress.correctAnswers >= totalExercises * 0.6 ? 2 : 1;
        const xpEarned = gameProgress.totalXpEarned + 5;
        completeLesson(stars, xpEarned);
      } else {
        setGameProgress(prev => ({
          ...prev,
          currentExerciseIndex: prev.currentExerciseIndex + 1,
        }));
      }
      setSelectedAnswer(null);
      setIsCorrect(null);
      setWordOrder([]);
      setInputValue('');
      setShowHint(false);
    };

    if (!currentExercise) return null;

    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4">
        <Confetti show={showConfetti} />
        
        <div className="max-w-md mx-auto space-y-4">
          {/* Progress Bar */}
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={() => { setScreen('lessons'); setCurrentLesson(null); }}
              className="p-2 rounded-full hover:bg-pink-200"
            >
              <span className="text-2xl">✕</span>
            </button>
            <div className="flex-1 bg-purple-100 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-pink-500 to-purple-500 h-3 rounded-full transition-all"
                style={{ width: `${(gameProgress.currentExerciseIndex / totalExercises) * 100}%` }}
              />
            </div>
            <span className="text-purple-600 font-bold">{gameProgress.currentExerciseIndex + 1}/{totalExercises}</span>
          </div>

          {/* Exercise Content */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-purple-200 text-center">
            <p className="text-sm text-purple-500 mb-2">
              {currentExercise.type === 'MULTIPLE_CHOICE' && 'Выбери правильный перевод'}
              {currentExercise.type === 'WORD_ORDER' && 'Собери предложение'}
              {currentExercise.type === 'LISTENING' && 'Прослушай и выбери'}
              {currentExercise.type === 'TRANSLATION_INPUT' && 'Напиши перевод'}
              {currentExercise.type === 'MATCHING' && 'Соедини пары'}
            </p>

            {/* MULTIPLE CHOICE */}
            {currentExercise.type === 'MULTIPLE_CHOICE' && (
              <div className="text-4xl font-bold text-purple-800 py-4">
                {currentExercise.question}
              </div>
            )}

            {/* WORD ORDER */}
            {currentExercise.type === 'WORD_ORDER' && (
              <div className="space-y-4">
                <p className="text-purple-600">{currentExercise.hint}</p>
                <div className="min-h-16 p-3 bg-purple-50 rounded-xl border-2 border-dashed border-purple-300 flex flex-wrap gap-2 justify-center">
                  {wordOrder.map((word, i) => (
                    <button
                      key={`${word}-${i}`}
                      onClick={() => {
                        const newOrder = [...wordOrder];
                        newOrder.splice(i, 1);
                        setWordOrder(newOrder);
                      }}
                      className="px-4 py-2 bg-gradient-to-r from-pink-400 to-purple-400 text-white rounded-xl font-medium shadow-md hover:shadow-lg transition-all"
                    >
                      {word}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* LISTENING */}
            {currentExercise.type === 'LISTENING' && (
              <button
                onClick={() => speakWord(currentExercise.question)}
                className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center shadow-xl mx-auto hover:scale-110 transition-transform"
              >
                <span className="text-4xl text-white">🔊</span>
              </button>
            )}

            {/* TRANSLATION INPUT */}
            {currentExercise.type === 'TRANSLATION_INPUT' && (
              <div className="space-y-4">
                <p className="text-2xl font-bold text-purple-800">{currentExercise.question}</p>
                {showHint && (
                  <p className="text-sm text-purple-500 bg-purple-50 p-2 rounded-lg">{currentExercise.hint}</p>
                )}
              </div>
            )}
          </div>

          {/* Answer Options */}
          {(currentExercise.type === 'MULTIPLE_CHOICE' || currentExercise.type === 'LISTENING') && currentExercise.options && (
            <div className="grid grid-cols-2 gap-3">
              {currentExercise.options.map((option, i) => (
                <button
                  key={option}
                  onClick={() => !selectedAnswer && checkAnswer(option)}
                  disabled={selectedAnswer !== null}
                  className={`p-4 rounded-xl font-medium transition-all ${
                    selectedAnswer === option
                      ? isCorrect
                        ? 'bg-green-400 text-white shadow-lg'
                        : 'bg-red-400 text-white shadow-lg'
                      : selectedAnswer !== null && option === currentExercise.correctAnswer
                      ? 'bg-green-400 text-white shadow-lg'
                      : 'bg-white border border-purple-200 text-purple-700 hover:border-purple-400'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {/* TRANSLATION INPUT */}
          {currentExercise.type === 'TRANSLATION_INPUT' && (
            <div className="space-y-3">
              <input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Напиши перевод на английском..."
                className="w-full h-14 text-lg bg-white border-purple-200 rounded-xl p-4 border focus:border-purple-400 focus:outline-none"
                disabled={isCorrect !== null}
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setShowHint(true)}
                  className="flex-1 p-3 rounded-xl border border-purple-200 text-purple-600 hover:bg-purple-50"
                  disabled={isCorrect !== null}
                >
                  💡 Подсказка
                </button>
                <button
                  onClick={() => checkAnswer(inputValue)}
                  className="flex-1 p-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-xl font-medium"
                  disabled={!inputValue || isCorrect !== null}
                >
                  Проверить
                </button>
              </div>
            </div>
          )}

          {/* WORD ORDER Button */}
          {currentExercise.type === 'WORD_ORDER' && (
            <button
              onClick={() => checkAnswer(wordOrder.join(' '))}
              className="w-full h-14 bg-gradient-to-r from-pink-500 to-purple-500 text-white text-lg rounded-xl font-medium"
              disabled={wordOrder.length === 0 || isCorrect !== null}
            >
              Проверить
            </button>
          )}

          {/* Result Feedback */}
          {isCorrect !== null && (
            <div className={`p-4 rounded-xl ${isCorrect ? 'bg-green-100 border border-green-300' : 'bg-red-100 border border-red-300'}`}>
              <div className="flex items-center gap-3">
                {isCorrect ? (
                  <>
                    <span className="text-3xl">🎉</span>
                    <div>
                      <p className="font-bold text-green-700">Правильно!</p>
                      <p className="text-sm text-green-600">+10 XP</p>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="text-3xl">😢</span>
                    <div>
                      <p className="font-bold text-red-700">Неправильно</p>
                      <p className="text-sm text-red-600">Ответ: {currentExercise.correctAnswer}</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Continue Button */}
          {isCorrect !== null && (
            <button
              onClick={handleNext}
              className="w-full h-14 bg-gradient-to-r from-pink-500 to-purple-500 text-white text-lg rounded-xl font-medium"
            >
              {gameProgress.currentExerciseIndex + 1 >= totalExercises ? 'Завершить урок' : 'Продолжить'} →
            </button>
          )}
        </div>
      </div>
    );
  };

  // ============ LESSON COMPLETE SCREEN ============
  const LessonCompleteScreen = () => {
    const totalExercises = currentLesson?.exercises.length || 0;
    const stars = gameProgress.correctAnswers >= totalExercises * 0.9 ? 3 :
                  gameProgress.correctAnswers >= totalExercises * 0.6 ? 2 : 1;

    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4 flex items-center justify-center">
        <Confetti show={true} />
        
        <div className="max-w-md w-full bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-2xl text-center">
          <div className="text-6xl mb-4">🎉</div>
          
          <h2 className="text-2xl font-bold text-purple-800 mb-2">Урок завершён!</h2>
          <p className="text-purple-600 mb-6">{currentLesson?.name}</p>

          {/* Stars */}
          <div className="flex justify-center gap-2 mb-6">
            {[...Array(3)].map((_, i) => (
              <span key={i} className={`text-4xl ${i < stars ? 'text-yellow-400' : 'text-gray-300'}`}>
                ⭐
              </span>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-4 bg-gradient-to-br from-pink-100 to-pink-200 rounded-xl">
              <span className="text-2xl">⚡</span>
              <p className="text-2xl font-bold text-pink-700">{gameProgress.totalXpEarned}</p>
              <p className="text-sm text-pink-600">XP заработано</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl">
              <span className="text-2xl">🎯</span>
              <p className="text-2xl font-bold text-purple-700">{gameProgress.correctAnswers}/{totalExercises}</p>
              <p className="text-sm text-purple-600">правильных</p>
            </div>
          </div>

          <button
            onClick={() => { setCurrentLesson(null); setScreen('lessons'); }}
            className="w-full h-14 bg-gradient-to-r from-pink-500 to-purple-500 text-white text-lg rounded-xl font-medium"
          >
            Продолжить →
          </button>
        </div>
      </div>
    );
  };

  // ============ PROFILE SCREEN ============
  const ProfileScreen = () => {
    const [name, setName] = useState(user?.name || '');
    const levelInfo = user ? getLevelFromXP(user.xp) : { level: 1, name: 'Новичок', progress: 0 };

    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4 pb-20">
        <div className="max-w-md mx-auto space-y-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setScreen('home')} className="p-2 rounded-full hover:bg-pink-200">
              <span className="text-2xl">←</span>
            </button>
            <h1 className="text-2xl font-bold text-purple-800">Профиль</h1>
          </div>

          {/* Avatar Selection */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-purple-200">
            <p className="text-sm text-purple-600 mb-3">Выбери аватар</p>
            <div className="grid grid-cols-5 gap-2">
              {AVATARS.map((avatar) => (
                <button
                  key={avatar}
                  onClick={() => updateUser({ avatar })}
                  className={`w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all ${
                    user?.avatar === avatar 
                      ? 'bg-gradient-to-br from-pink-400 to-purple-500 shadow-lg scale-110' 
                      : 'bg-purple-100 hover:bg-purple-200'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-purple-200">
            <p className="text-sm text-purple-600 mb-2">Твоё имя</p>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => updateUser({ name })}
              className="w-full p-3 rounded-xl border border-purple-200 focus:border-purple-400 focus:outline-none"
            />
          </div>

          {/* Stats */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-purple-200">
            <h3 className="font-bold text-purple-800 mb-3">Статистика</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-purple-600">Уровень</span>
                <span className="font-bold text-purple-800">{levelInfo.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-purple-600">XP</span>
                <span className="font-bold text-purple-800">{user?.xp || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-purple-600">Уроков пройдено</span>
                <span className="font-bold text-purple-800">{user?.totalLessons || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-purple-600">Правильных ответов</span>
                <span className="font-bold text-purple-800">{user?.correctAnswers || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ============ LEADERBOARD SCREEN ============
  const LeaderboardScreen = () => {
    // Mock leaderboard data (in real app, this would come from a backend)
    const leaderboard = [
      { name: 'Анна', xp: 1250, avatar: '🌸' },
      { name: 'Маша', xp: 980, avatar: '🦄' },
      { name: 'Даша', xp: 750, avatar: '🐰' },
      { name: user?.name || 'Ты', xp: user?.xp || 0, avatar: user?.avatar || '🐱', isUser: true },
      { name: 'Лена', xp: 420, avatar: '🌟' },
      { name: 'Катя', xp: 350, avatar: '🎀' },
    ].sort((a, b) => b.xp - a.xp);

    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4 pb-20">
        <div className="max-w-md mx-auto space-y-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setScreen('home')} className="p-2 rounded-full hover:bg-pink-200">
              <span className="text-2xl">←</span>
            </button>
            <h1 className="text-2xl font-bold text-purple-800">Рейтинг</h1>
          </div>

          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-purple-200">
            {leaderboard.map((player, index) => (
              <div 
                key={index}
                className={`flex items-center gap-3 p-3 rounded-xl mb-2 ${
                  player.isUser ? 'bg-gradient-to-r from-pink-200 to-purple-200' : 'bg-purple-50'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  index === 0 ? 'bg-yellow-400 text-white' :
                  index === 1 ? 'bg-gray-300 text-white' :
                  index === 2 ? 'bg-orange-400 text-white' :
                  'bg-purple-200 text-purple-600'
                }`}>
                  {index + 1}
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-300 to-purple-400 flex items-center justify-center text-xl">
                  {player.avatar}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-purple-800">{player.name}</p>
                  <p className="text-sm text-purple-600">{player.xp} XP</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-purple-200 p-2">
          <div className="max-w-md mx-auto flex justify-around">
            <button onClick={() => setScreen('home')} className="flex flex-col items-center text-purple-600 p-2">
              <span className="text-2xl">🏠</span>
              <span className="text-xs">Главная</span>
            </button>
            <button onClick={() => setScreen('topics')} className="flex flex-col items-center text-purple-600 p-2">
              <span className="text-2xl">📚</span>
              <span className="text-xs">Темы</span>
            </button>
            <button onClick={() => setScreen('leaderboard')} className="flex flex-col items-center text-pink-600 p-2">
              <span className="text-2xl">👑</span>
              <span className="text-xs">Рейтинг</span>
            </button>
            <button onClick={() => setScreen('rewards')} className="flex flex-col items-center text-purple-600 p-2">
              <span className="text-2xl">🎁</span>
              <span className="text-xs">Награды</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ============ REWARDS SCREEN ============
  const RewardsScreen = () => {
    const rewards = [
      { id: '1', name: 'Первый шаг', description: 'Завершите первый урок', emoji: '🌟', unlocked: (user?.totalLessons || 0) >= 1 },
      { id: '2', name: 'Отличное начало', description: 'Получите 100 XP', emoji: '⭐', unlocked: (user?.xp || 0) >= 100 },
      { id: '3', name: 'Старательный ученик', description: 'Завершите 5 уроков', emoji: '📚', unlocked: (user?.totalLessons || 0) >= 5 },
      { id: '4', name: 'Мастер слов', description: '50 правильных ответов', emoji: '🎯', unlocked: (user?.correctAnswers || 0) >= 50 },
      { id: '5', name: 'Знаток', description: 'Получите 300 XP', emoji: '🏆', unlocked: (user?.xp || 0) >= 300 },
      { id: '6', name: 'Эксперт', description: 'Получите 600 XP', emoji: '👑', unlocked: (user?.xp || 0) >= 600 },
    ];

    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4 pb-20">
        <div className="max-w-md mx-auto space-y-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setScreen('home')} className="p-2 rounded-full hover:bg-pink-200">
              <span className="text-2xl">←</span>
            </button>
            <h1 className="text-2xl font-bold text-purple-800">Награды</h1>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {rewards.map((reward) => (
              <div 
                key={reward.id}
                className={`bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg border text-center ${
                  reward.unlocked ? 'border-yellow-400' : 'border-purple-200 opacity-60'
                }`}
              >
                <div className={`text-4xl mb-2 ${reward.unlocked ? '' : 'grayscale'}`}>
                  {reward.emoji}
                </div>
                <h3 className="font-bold text-purple-800">{reward.name}</h3>
                <p className="text-xs text-purple-600">{reward.description}</p>
                {reward.unlocked && <span className="text-green-500 text-xs">✓ Получено!</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-purple-200 p-2">
          <div className="max-w-md mx-auto flex justify-around">
            <button onClick={() => setScreen('home')} className="flex flex-col items-center text-purple-600 p-2">
              <span className="text-2xl">🏠</span>
              <span className="text-xs">Главная</span>
            </button>
            <button onClick={() => setScreen('topics')} className="flex flex-col items-center text-purple-600 p-2">
              <span className="text-2xl">📚</span>
              <span className="text-xs">Темы</span>
            </button>
            <button onClick={() => setScreen('leaderboard')} className="flex flex-col items-center text-purple-600 p-2">
              <span className="text-2xl">👑</span>
              <span className="text-xs">Рейтинг</span>
            </button>
            <button onClick={() => setScreen('rewards')} className="flex flex-col items-center text-pink-600 p-2">
              <span className="text-2xl">🎁</span>
              <span className="text-xs">Награды</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ============ RENDER CURRENT SCREEN ============
  return (
    <>
      {screen === 'home' && <HomeScreen />}
      {screen === 'topics' && <TopicsScreen />}
      {screen === 'lessons' && <LessonsScreen />}
      {screen === 'lesson' && <LessonScreen />}
      {screen === 'lesson-complete' && <LessonCompleteScreen />}
      {screen === 'profile' && <ProfileScreen />}
      {screen === 'leaderboard' && <LeaderboardScreen />}
      {screen === 'rewards' && <RewardsScreen />}
    </>
  );
}
