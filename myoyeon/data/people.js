/* ==========================================================================
   data/people.js — 인연궤도 데모 프로필 10명
   --------------------------------------------------------------------------
   · 모두 화면 확인용 가상 프로필이다(demo: true). 실제 회원이 아니다.
   · 생년월일시는 만세력으로 실제 계산되어, 표시되는 일주·오행은 계산값이다.
   · values 키는 data/values.js 의 축 id(contact·space·conflict·money·affection).
   ========================================================================== */
(function (global) {
  'use strict';

  var PEOPLE = [
    {
      id: 'p01', demo: true, name: '하윤', gender: '여성', ageYear: 1994,
      birth: { y: 1994, m: 5, d: 12, hourIdx: 8, hourKnown: true },
      area: '관악구', purpose: '결혼을 전제로', job: '브랜드 마케터',
      tags: ['주말엔 전시', '필름카메라', '매운 음식'],
      intro: '일할 때는 야무지고, 쉬는 날은 아주 느긋해요. 좋아하는 사람에게는 서두르지 않고 오래 알아가는 쪽이에요.',
      values: { contact: 'b', space: 'b', conflict: 'a', money: 'a', affection: 'b' },
      musts: ['conflict'],
      cards: {
        gleam: '늦은 오후에 동네를 한 시간쯤 걷고, 사람 적은 카페에서 오래 이야기하는 데이트요.',
        discover: '주말 하루는 혼자 보내야 충전돼요. 대신 그날 저녁은 온전히 같이 있고 싶어요.',
        relation: '다투면 그날 안에 이야기하고 싶어요. 미루면 잠이 안 와서요.'
      }
    },
    {
      id: 'p02', demo: true, name: '서준', gender: '남성', ageYear: 1990,
      birth: { y: 1990, m: 9, d: 2, hourIdx: 1, hourKnown: true },
      area: '동작구', purpose: '진지한 연애', job: 'IT 서비스 기획',
      tags: ['러닝', '재즈', '집에서 요리'],
      intro: '말이 많지는 않은데, 한 번 한 약속은 지키는 편이에요. 관계에서도 화려한 것보다 오래 가는 걸 좋아해요.',
      values: { contact: 'b', space: 'a', conflict: 'a', money: 'a', affection: 'b' },
      musts: ['space'],
      cards: {
        gleam: '아침에 같이 뛰고, 그 근처에서 국밥 한 그릇 먹는 데이트요.',
        discover: '하루에 한두 시간은 혼자 있어야 정리가 돼요. 그 시간은 서로 존중했으면 해요.',
        relation: '감정이 올라오면 결론이 이상해져서, 한 시간만 두고 다시 이야기하자고 말해요.'
      }
    },
    {
      id: 'p03', demo: true, name: '지안', gender: '여성', ageYear: 1996,
      birth: { y: 1996, m: 11, d: 3, hourIdx: 6, hourKnown: true },
      area: '마포구', purpose: '진지한 연애', job: '콘텐츠 에디터',
      tags: ['글쓰기', '서점', '파스타'],
      intro: '좋아하는 걸 좋아한다고 바로 말하는 편이에요. 그래서 표현이 빠른 사람과 잘 맞아요. 다만 그만큼 돌아서는 것도 빠르죠.',
      values: { contact: 'a', space: 'c', conflict: 'c', money: 'c', affection: 'a' },
      musts: ['affection'],
      cards: {
        gleam: '같이 서점에서 한 시간씩 흩어져 책 고르고, 고른 책을 서로 바꿔 읽는 데이트요.',
        discover: '혼자 있는 시간이 아주 많이는 필요 없어요. 대신 아무것도 안 해도 같이 있는 시간이 중요해요.',
        relation: '딱딱하게 앉아서 말하기보다, 같이 뭐 하다가 자연스럽게 풀리는 쪽이 편해요.'
      }
    },
    {
      id: 'p04', demo: true, name: '도현', gender: '남성', ageYear: 1993,
      birth: { y: 1993, m: 12, d: 18, hourIdx: 0, hourKnown: true },
      area: '성동구', purpose: '결혼을 전제로', job: '건축 설계',
      tags: ['사진', '오래된 동네', '드립 커피'],
      intro: '조용한 편인데, 기억은 오래 하는 쪽이에요. 말보다는 같이 있는 시간으로 마음을 보여줘요.',
      values: { contact: 'c', space: 'a', conflict: 'b', money: 'b', affection: 'c' },
      musts: ['space'],
      cards: {
        gleam: '서로 할 일 하다가 저녁에 잠깐 만나 걷는 데이트요. 짧아도 자주요.',
        discover: '혼자 있는 시간이 꽤 필요해요. 그걸 서운함으로 받지 않는 사람이면 좋겠어요.',
        relation: '하루 정도는 조용히 있다가, 먼저 안부를 물어요.'
      }
    },
    {
      id: 'p05', demo: true, name: '예린', gender: '여성', ageYear: 1997,
      birth: { y: 1997, m: 8, d: 5, hourIdx: 5, hourKnown: true },
      area: '송파구', purpose: '진지한 연애', job: '간호사',
      tags: ['헬스', '베이킹', '강아지'],
      intro: '사람 챙기는 걸 좋아해요. 대신 챙긴 걸 알아봐 주면 오래 기억해요. 계획 세우는 것도 좋아하는 편이에요.',
      values: { contact: 'a', space: 'b', conflict: 'b', money: 'a', affection: 'b' },
      musts: ['money'],
      cards: {
        gleam: '같이 장 보고 집에서 저녁 해 먹는 데이트요. 만드는 시간이 제일 좋아요.',
        discover: '반반이 좋아요. 교대 근무라서 혼자 쉬는 날이 꼭 필요해요.',
        relation: '먼저 차분해질 시간을 달라고 말하고, 다음 날 꼭 다시 이야기해요.'
      }
    },
    {
      id: 'p06', demo: true, name: '민규', gender: '남성', ageYear: 1993,
      birth: { y: 1993, m: 7, d: 14, hourIdx: 7, hourKnown: true },
      area: '서초구', purpose: '진지한 연애', job: '스타트업 개발',
      tags: ['자전거', '맥주', '여행 계획'],
      intro: '좋으면 바로 말하는 편이고, 표정에 다 나와요. 관계도 빨리 시작하고 오래 가는 쪽을 좋아해요.',
      values: { contact: 'a', space: 'c', conflict: 'a', money: 'c', affection: 'a' },
      musts: ['affection'],
      cards: {
        gleam: '퇴근하고 바로 만나서 늦게까지 떠드는 데이트요. 다음 날 좀 피곤해도 좋아요.',
        discover: '혼자 있는 시간은 많지 않아도 돼요. 대신 시간이 나면 바로 만나고 싶어요.',
        relation: '그날 바로 풀고 싶어요. 잠들기 전엔 꼭 이야기해요.'
      }
    },
    {
      id: 'p07', demo: true, name: '소은', gender: '여성', ageYear: 1991,
      birth: { y: 1991, m: 4, d: 16, hourIdx: 3, hourKnown: true },
      area: '강서구', purpose: '천천히 알아가요', job: '플로리스트',
      tags: ['꽃', '새벽 시장', '산책'],
      intro: '관계를 서두르지 않아요. 좋아도 한동안 조용히 살피고, 확신이 서면 오래 곁에 있는 편이에요.',
      values: { contact: 'b', space: 'a', conflict: 'c', money: 'b', affection: 'c' },
      musts: ['contact'],
      cards: {
        gleam: '이른 아침에 같이 시장 구경하고, 꽃 한 다발 골라 오는 데이트요.',
        discover: '혼자 있는 새벽이 제일 좋아요. 그 시간을 이해받고 싶어요.',
        relation: '분위기가 풀리면서 자연스럽게 웃게 되면, 그때가 끝이에요.'
      }
    },
    {
      id: 'p08', demo: true, name: '태오', gender: '남성', ageYear: 1991,
      birth: { y: 1991, m: 9, d: 8, hourIdx: 9, hourKnown: true },
      area: '관악구', purpose: '결혼을 전제로', job: '회계사',
      tags: ['와인', '클래식', '정리정돈'],
      intro: '취향이 분명한 편이에요. 좋은 건 천천히 고르고, 한 번 정하면 오래 씁니다. 관계도 비슷해요.',
      values: { contact: 'c', space: 'b', conflict: 'b', money: 'a', affection: 'b' },
      musts: ['money'],
      cards: {
        gleam: '조용한 와인바에서 두 시간 이야기하는 데이트요. 사람 많은 곳보다요.',
        discover: '적당히 필요해요. 예정 없이 혼자 있는 오후가 좋아요.',
        relation: '하루 뒤에, 감정 말고 사실부터 이야기해요.'
      }
    },
    {
      id: 'p09', demo: true, name: '유진', gender: '여성', ageYear: 1994,
      birth: { y: 1994, m: 2, d: 8, hourIdx: 4, hourKnown: true },
      area: '성남시', purpose: '진지한 연애', job: 'UX 리서처',
      tags: ['인터뷰', '도자기', '산'],
      intro: '사람 이야기 듣는 걸 좋아해요. 다만 제 이야기도 궁금해하는 사람이면 좋겠어요.',
      values: { contact: 'a', space: 'b', conflict: 'a', money: 'b', affection: 'c' },
      musts: ['conflict'],
      cards: {
        gleam: '같이 도자기 한 번 만들고, 근처에서 국수 먹는 데이트요.',
        discover: '반반이면 좋아요. 같이 있는 날은 온전히 같이 있고 싶어요.',
        relation: '그날 안에 이야기해요. 대신 결론을 서두르지는 않아요.'
      }
    },
    {
      id: 'p10', demo: true, name: '준호', gender: '남성', ageYear: 1998,
      birth: { y: 1998, m: 12, d: 11, hourIdx: 10, hourKnown: true },
      area: '수원시', purpose: '천천히 알아가요', job: '음향 엔지니어',
      tags: ['밴드', '영화', '밤 산책'],
      intro: '말하는 것보다 같이 뭔가 하는 게 편해요. 관계도 천천히, 대신 오래 가는 쪽이 좋아요.',
      values: { contact: 'b', space: 'a', conflict: 'c', money: 'c', affection: 'c' },
      musts: ['space'],
      cards: {
        gleam: '같이 영화 보고, 나오는 길에 한 시간쯤 걸으며 이야기하는 데이트요.',
        discover: '혼자 음악 듣는 시간이 꼭 필요해요. 그 시간이 있어야 다정해져요.',
        relation: '일단 혼자 정리할 시간을 갖고, 다음에 먼저 웃으면서 말 걸어요.'
      }
    }
  ];

  global.MY_PEOPLE = PEOPLE;
})(typeof window !== 'undefined' ? window : globalThis);
