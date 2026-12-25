import type { ImageAsset } from '@/lib/image'
import type { Counter, QuestionInput, SittingInput, Step } from '@/lib/counter'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const photo = (name: string, width: number, height: number): ImageAsset => ({ url: `/counter/${name}.webp`, width, height, thumb: `/counter/${name}-s.webp` })
/** 정사각형 1:1. 코스 한 점 */
const piece = (name: string) => photo(name, 1024, 1024)
/** 세로 4:5. 손과 재료 */
const tall = (name: string) => photo(name, 1120, 1400)
/** 가로 3:2. 공간 */
const wide = (name: string) => photo(name, 1536, 1024)
const at = (hour: number, minute = 0) => hour * 60 + minute

/** 간장을 바르고 고추냉이를 얹는 초밥에 늘 들어가는 것 */
const NIGIRI = ['raw', 'soy', 'wasabi']
const step = (id: string, name: string, text: string, uses: string[], swaps: Step['swaps'] = []): Step => ({ id, name, text, image: piece(`course-${id}`), uses, swaps })

export const counter: Counter = {
  name: 'Pale Cedar',
  koreanName: '페일시더',
  hero: { title: '여덟 자리, 저녁 두 번', image: photo('hero', 1920, 1080), mobileImage: photo('hero-m', 1080, 1920) },
  seats: {
    count: 8,
    gaps: [],
    party: 4,
    notes: [
      { seat: 1, text: '문에서 가까운 끝자리' },
      { seat: 4, text: '도마 바로 앞' },
      { seat: 5, text: '도마 바로 앞' },
      { seat: 8, text: '벽을 옆에 둔 끝자리' },
    ],
  },
  course: {
    name: '저녁 오마카세',
    text: '그날 들어온 재료에 따라 순서와 생선이 조금씩 달라져요.',
    price: 160000,
    deposit: 40000,
    steps: [
      step('egg-custard', '달걀찜', '따뜻한 것부터', ['egg', 'soy'], [{ name: '무 조림', uses: ['soy'] }]),
      step('abalone', '전복찜', '내장 소스를 곁들여요', ['shell', 'soy'], [{ name: '표고 조림', uses: ['soy'] }]),
      step('flounder', '광어', '다시마에 하루 재워요', NIGIRI),
      step('squid', '한치', '잔칼집을 넣어요', ['squid', ...NIGIRI], [{ name: '참돔', uses: NIGIRI }]),
      step('shrimp', '단새우', '세 마리를 겹쳐요', ['crab', ...NIGIRI], [{ name: '가리비', uses: ['shell', ...NIGIRI] }, { name: '참돔', uses: NIGIRI }]),
      step('horse-mackerel', '전갱이', '실파와 생강을 올려요', ['blue', ...NIGIRI], [{ name: '방어', uses: NIGIRI }]),
      step('tuna', '참치 속살', '간장에 잠깐 담가요', NIGIRI),
      step('tuna-belly', '참치 뱃살', '손의 온기로 녹여요', NIGIRI),
      step('sea-urchin', '성게알', '김이 바삭할 때 드세요', ['uni', 'raw', 'soy'], [{ name: '오이말이', uses: ['soy'] }]),
      step('eel', '붕장어', '한 번 더 구워 내요', ['eel', 'soy'], [{ name: '가지구이', uses: ['soy'] }]),
      step('clam-soup', '조개 맑은 국', '', ['shell'], [{ name: '채소 맑은 국', uses: [] }]),
      step('egg-cake', '달걀구이', '마지막 한 점', ['egg'], [{ name: '제철 과일', uses: [] }]),
    ],
    ingredients: [
      { id: 'crab', name: '갑각류', note: '새우, 게', remove: false },
      { id: 'shell', name: '조개류', note: '전복, 가리비, 조개', remove: false },
      { id: 'blue', name: '등푸른생선', note: '전갱이', remove: false },
      { id: 'squid', name: '오징어', note: '한치', remove: false },
      { id: 'uni', name: '성게알', note: '', remove: false },
      { id: 'eel', name: '장어', note: '붕장어', remove: false },
      { id: 'egg', name: '달걀', note: '달걀찜, 달걀구이', remove: false },
      { id: 'wasabi', name: '고추냉이', note: '빼고 쥐어 드려요', remove: true },
      { id: 'raw', name: '날생선', note: '초밥 대부분', remove: false },
      { id: 'soy', name: '콩·밀', note: '간장', remove: false },
    ],
    refunds: [
      { days: 3, percent: 0 },
      { days: 1, percent: 10 },
      { days: 0, percent: 25 },
    ],
  },
  hands: [
    { name: '쥐기', text: '밥은 사람 체온만큼 따뜻하게 쥐어요.', image: tall('hand-press') },
    { name: '썰기', text: '한 번에 당겨 썰어요.', image: tall('hand-slice') },
    { name: '바르기', text: '간장은 붓으로 발라 드려요.', image: tall('hand-brush') },
    { name: '갈기', text: '고추냉이는 앉으신 뒤에 갈아요.', image: tall('hand-grate') },
    { name: '놓기', text: '받자마자 드시는 게 가장 맛있어요.', image: tall('hand-serve') },
  ],
  materials: [
    { name: '생선', text: '통째로 받아 손질해요.', image: tall('material-fish') },
    { name: '쌀', text: '조금 되게 지어요.', image: tall('material-rice') },
    { name: '고추냉이', text: '뿌리째 갈아 써요.', image: tall('material-wasabi') },
    { name: '김', text: '내기 바로 전에 구워요.', image: tall('material-nori') },
  ],
  places: [
    { name: '카운터', text: '삼나무 한 장을 길게 놓았어요.', image: wide('space-counter') },
    { name: '여덟 자리', text: '모두 도마를 보고 앉아요.', image: wide('space-seats') },
    { name: '들어오는 곳', text: '외투는 문 옆에서 받아 드려요.', image: wide('space-entry') },
    { name: '그릇', text: '흰 그릇과 나무 받침만 써요.', image: wide('space-shelf') },
  ],
  chef: { name: '홍길동', text: '주방장이 직접 쓴 소개를 넣는 자리예요.' },
  caution: {
    raw: '익히지 않은 생선과 조개를 내요. 임신 중이거나 면역이 약한 분, 날것을 피해야 하는 분은 예약하기 전에 전화해 주세요.',
    allergy: '예약에 적은 재료는 주방장에게 전하고, 오신 날 자리에서 한 번 더 여쭤봐요. 모든 재료를 한 주방에서 다루니 적은 양에도 반응하는 알레르기는 전화로 먼저 말씀해 주세요.',
  },
  origins: [
    { name: '쌀', value: '원산지를 적는 자리' },
    { name: '광어', value: '원산지를 적는 자리' },
    { name: '참치', value: '원산지를 적는 자리' },
    { name: '전복', value: '원산지를 적는 자리' },
    { name: '붕장어', value: '원산지를 적는 자리' },
  ],
  guides: [
    { title: '시작 시각', text: '모두 함께 시작해요. 10분 전까지 와 주세요.' },
    { title: '늦으시면', text: '먼저 나간 것은 다시 내기 어려워요. 늦으실 것 같으면 전화해 주세요.' },
    { title: '향', text: '진한 향수는 옆자리의 식사를 가릴 수 있어요.' },
    { title: '마실 것', text: '술과 차는 오신 자리에서만 주문받아요.' },
    { title: '아이와 함께', text: '한 자리에 한 분씩 같은 코스를 드세요. 함께 오실 아이의 나이를 전화로 말씀해 주세요.' },
    { title: '사진', text: '소리와 플래시를 끄고 찍어 주세요.' },
  ],
  booking: { lead: 180, months: 2 },
  closures: [{ day: '01-01', name: '새해 첫날' }],
  location: {
    address: '○○시 ○○구 삼나무길 8, 1층 (견본 주소)',
    mapUrl: '',
    image: wide('location-door'),
    guides: [
      { title: '지하철', text: '○○역 3번 출구에서 걸어서 6분쯤 걸려요.' },
      { title: '차', text: '가게 앞에는 세울 수 없어요. 길 건너 공영 주차장을 써 주세요.' },
      { title: '입구', text: '간판 없이 나무 문만 있어요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '홍길동', businessNumber: '000-00-00000' },
}

/** 일요일은 쉰다. */
const week = [false, true, true, true, true, true, true]
export const sittings: (SittingInput & { slug: string })[] = [
  { slug: 'first', name: '1부', startsAt: at(17, 30), minutes: 120, week, active: true },
  { slug: 'second', name: '2부', startsAt: at(20), minutes: 120, week, active: true },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'occasion', label: '특별한 날인가요?', kind: 'choice', options: ['생일', '기념일', '손님 대접', '그냥 저녁'], required: false },
]
