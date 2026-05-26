export const CLUB_LIST = [
  // 교양
  '다이다이', 'Roll Dice', 'Youth Culture', 'AVES', '가온',
  // 학술
  '한별', '보이는소리', 'VITALL',
  // 문화
  'SIVA CREW', '극예술 연구회 (시네씨아)', '꼴로르', '민속연구회',
  '블랙홀', '소용돌이', '소울로직', '아르페지오', '징검다리사진반',
  '창문학동인회', '푸른소리', '홀리보이스', '폴리포니', 'RHEIN Philharmonic',
  // 봉사
  'RCY', '로타랙트', '어울림', '위더스', 'ADOZ in Green On', '아이펫츄',
  // 체육
  '타우루스', '바이펙스', '화랑검우회', '물밑세상', '반쪽날개',
  '수영사랑', '콕콕', '태극태권도연구회', '페가수스', '푸른밀가루', '엣지', 'Light Weight', '북두칠성',
  // 종교
  'C.C.C', 'I.V.F', 'I.Y.F', 'SFC', '가톨릭학생회', '불교학생회', '네비게이토',
] as const

export type ClubName = (typeof CLUB_LIST)[number]
