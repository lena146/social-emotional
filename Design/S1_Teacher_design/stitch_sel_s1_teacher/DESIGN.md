---
name: 정서적 성장 진단 및 관찰 시스템
colors:
  surface: '#f8f9fd'
  surface-dim: '#d9dade'
  surface-bright: '#f8f9fd'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3f7'
  surface-container: '#edeef2'
  surface-container-high: '#e7e8ec'
  surface-container-highest: '#e1e2e6'
  on-surface: '#191c1f'
  on-surface-variant: '#4d444d'
  inverse-surface: '#2e3134'
  inverse-on-surface: '#eff1f5'
  outline: '#7e747e'
  outline-variant: '#d0c3ce'
  surface-tint: '#7a4e84'
  primary: '#1f002a'
  on-primary: '#ffffff'
  primary-container: '#3a1245'
  on-primary-container: '#ab7ab4'
  inverse-primary: '#eab4f2'
  secondary: '#5353b3'
  on-secondary: '#ffffff'
  secondary-container: '#9999fe'
  on-secondary-container: '#2d2b8b'
  tertiary: '#0f0d1b'
  on-tertiary: '#ffffff'
  tertiary-container: '#252231'
  on-tertiary-container: '#8e889b'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#fcd7ff'
  primary-fixed-dim: '#eab4f2'
  on-primary-fixed: '#30083c'
  on-primary-fixed-variant: '#61366b'
  secondary-fixed: '#e2dfff'
  secondary-fixed-dim: '#c2c1ff'
  on-secondary-fixed: '#0b006b'
  on-secondary-fixed-variant: '#3b3a99'
  tertiary-fixed: '#e6dff4'
  tertiary-fixed-dim: '#cac3d8'
  on-tertiary-fixed: '#1c1a28'
  on-tertiary-fixed-variant: '#484455'
  background: '#f8f9fd'
  on-background: '#191c1f'
  surface-variant: '#e1e2e6'
typography:
  headline-lg:
    fontFamily: system-ui, -apple-system, 'Pretendard', sans-serif
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: system-ui, -apple-system, 'Pretendard', sans-serif
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: system-ui, -apple-system, 'Pretendard', sans-serif
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: system-ui, -apple-system, 'Pretendard', sans-serif
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: system-ui, -apple-system, 'Pretendard', sans-serif
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
    letterSpacing: -0.005em
  body-md:
    fontFamily: system-ui, -apple-system, 'Pretendard', sans-serif
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
    letterSpacing: 0em
  body-strong:
    fontFamily: system-ui, -apple-system, 'Pretendard', sans-serif
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: 0em
  label-md:
    fontFamily: system-ui, -apple-system, 'Pretendard', sans-serif
    fontSize: 15px
    fontWeight: '500'
    lineHeight: 22px
    letterSpacing: 0em
  label-sm:
    fontFamily: system-ui, -apple-system, 'Pretendard', sans-serif
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 2rem
  space-xs: 0.375rem
  space-sm: 0.75rem
  space-md: 1.25rem
  space-lg: 2rem
  space-xl: 3rem
---

## Brand & Style

이 디자인 시스템은 아동과 청소년의 내면적 성장과 사회·정서적 발달을 정량화된 성적이나 서열이 아닌, 온전한 관찰과 지지적인 언어로 기록하기 위한 인터페이스입니다. 교사, 상담사, 학부모가 주 사용자로, 복잡하고 분주한 교육 및 돌봄 현장에서 고요하고 정제된 안정감을 느낄 수 있어야 합니다.

### Design Style: Minimal Restraint (절제된 미니멀리즘)
시각적 자극을 극도로 통제하며 오직 내용과 텍스트의 무게감에 집중합니다.
- 평가 지표(점수, 등급, 백분위), 사진, 프로필 이미지, 일러스트레이션을 완전히 배제합니다.
- 어떤 형태의 그라디언트(선형, 원형, 블러)도 사용하지 않으며 단색 면(Solid surface)으로만 구조를 형성합니다.
- 성패나 경고를 상징하는 적색/녹색 체계를 완전히 배제하고, 차분한 보라와 저채도 파스텔 톤을 사용하여 감정적 낙인을 차단합니다.
- 모든 UI의 텍스트는 100% 한국어로만 구성하며, 직관적이고 다정한 어조의 한국어 어휘를 사용합니다.

## Colors

색상은 정서적 안정감과 명확한 구분을 동시에 부여하도록 설계되었습니다. 배경과 카드 간의 정교한 명도 차이만으로 평면적 깊이를 형성합니다.

### Base Canvas & Surfaces
- 바탕 배경: `#F1F2F6` (차분하고 눈이 편안한 라이트 그레이)
- 카드 및 사이드바: `#FFFFFF` (순백색 표면)
- 카드 내부 세부 섹션: `#F6F7FA` (은은한 보조 배경)
- 포인트 컨테이너(아이 발화 인용, 주요 안내문 상자): 바탕 `#EFE8FD`, 텍스트 `#3A1245`

### Primary & Interactive Elements
- 주요 실행 버튼(Primary CTA): 배경 `#3A1245`, 텍스트 `#FFFFFF`
- 강조 색상(체크박스, 링크, 활성 선택 요소): `#8C8CF0`
- 활성 단계(Active Step Indicator): 배경 `#E6E6FC`, 텍스트 `#3B3BB3`
- 본문 텍스트: `#1B1830` (가독성이 확보된 깊은 남보라빛 흑색)
- 보조 텍스트: `#6B6F80` (정보의 위계를 나누는 절제된 회색)

### 관찰 영역별 태그 및 막대 색상
영역별 상태는 평가를 배제한 순수한 범주 구분을 위한 전용 색상 체계를 사용합니다.
1. **마음 건강**
   - 태그: 배경 `#E6E6FC`, 텍스트 `#3B3BB3`
   - 막대 색상: `#8C8CF0`
2. **자기 인식 및 조절**
   - 태그: 배경 `#EFE8FD`, 텍스트 `#4B2E91`
   - 막대 색상: `#C8B6FA`
3. **타인과 긍정적 관계**
   - 태그: 배경 `#EEFBC4`, 텍스트 `#3A4A00`
   - 막대 색상: `#C4F23A`
4. **건강한 공동체**
   - 태그: 배경 `#DDF4F6`, 텍스트 `#0F4A52`
   - 막대 색상: `#7AD7E0`

*주의: 붉은색과 초록색을 통한 합격/불합격, 위험/안전과 같은 이분법적 평가 암시를 엄격히 금지합니다.*

## Typography

본 디자인 시스템의 모든 타이포그래피는 한글 가독성을 최우선으로 고려한 고딕(Pretendard 및 시스템 기본 고딕 산세리프) 계열을 사용합니다.

### 원칙
- **최소 본문 크기 규정:** 본문 텍스트는 시각적 피로도를 낮추고 명확한 전달력을 유지하기 위해 최소 16px 이상으로만 렌더링합니다.
- **순수 한국어 사용:** 화면 내 모든 텍스트, 라벨, 도움말, 메타데이터는 100% 한국어로 표기합니다. 영문 약어, 외래어, 로마자 표기를 엄격히 배제합니다.
- **평가 배제형 문장 서술:** 숫자로 된 점수, 등급, 수치적 변화 대신 정성적 서술과 관찰 문장을 담을 수 있도록 넉넉한 줄바꿈과 행간(1.6~1.7)을 보장합니다.

## Layout & Spacing

여백은 시각적 요소를 단단하게 잡아주는 골격입니다. 바탕 배경(`#F1F2F6`)과 백색 컨테이너 간의 여백을 넉넉하게 두어 호흡할 공간을 만듭니다.

### 레이아웃 구조
- **사이드바 (내비게이션 기둥):** 뷰포트 좌측 끝에 완전히 붙지 않고 16px~24px 가량 띄워진 독립된 흰색 둥근 기둥(Floating Rounded Pillar) 형태로 배치됩니다.
- **콘텐츠 영역:** 유동적인 카드 그리드 구조로 작동하며, 정보의 깊이에 따라 1단 혹은 2단 분할 배치를 기본으로 합니다.

### 반응형 규칙
- **데스크톱 (1200px 이상):** 떠 있는 사이드바(너비 280px)와 메인 콘텐츠 카드 간 24px의 간격을 유지합니다.
- **태블릿 (768px - 1199px):** 사이드바가 슬라이드 인 오버레이로 전환되며, 콘텐츠 카드의 외곽 마진은 24px로 조정됩니다.
- **모바일 (767px 이하):** 상단 고정 헤더와 하단 둥근 플로팅 탭바 형태로 전환되며, 외곽 마진은 16px, 카드 간 간격은 16px로 축소됩니다.

## Elevation & Depth

이 디자인 시스템에서는 어떠한 그림자(Drop shadow)도 일체 사용하지 않습니다 (`shadow-none`). 

### 무그림자(Flat Contrast) 조형 기법
- **배경 분리를 통한 계층 형성:** 순백색(`#FFFFFF`) 카드 및 사이드바와 은은한 회색 바탕(`#F1F2F6`)의 대비만으로 물리적 레이어를 형성합니다.
- **카드 내부 위계:** 카드 안의 2차 세부 영역은 미세하게 톤이 다른 `#F6F7FA` 배경을 사용하여 구분합니다.
- **단색 강조:** 테두리선이나 그림자 효과 없이 면(Surface)의 색상 차이와 절제된 18px 모서리 곡률만으로 정보 블록을 분리합니다.

## Shapes

날카로움을 배제하고 정서적 온기를 전하기 위해 부드러운 곡률을 일관되게 적용합니다.

### 모서리 곡률 규격
- **카드 컨테이너:** 18px (`rounded-[18px]`) 고정 곡률을 사용하여 독립적인 패널 느낌을 완성합니다.
- **사이드바:** 외곽 전체에 24px 이상의 넉넉한 둥근 곡률을 적용하여 부드러운 기둥 형태를 유지합니다.
- **인터랙션 및 태그 요소:** 버튼, 영역 태그, 진행 단계 표시기는 완전한 알약 형태(`rounded-full`)를 가집니다.
- **내부 강조 박스(포인트 컨테이너):** 16px의 둥근 모서리를 적용하여 카드 내부에서 부드럽게 감싸안는 느낌을 부여합니다.

## Components

모든 컴포넌트는 그림자와 그라디언트 없이 플랫한 단색 면으로 렌더링되며, 100% 한국어로 표현됩니다.

### 1. 주요 실행 버튼 (Primary CTA)
- 배경: `#3A1245`
- 텍스트: `#FFFFFF`, 16px, 굵게
- 형태: 완전한 알약 형태 (`rounded-full`)
- 패딩: 상하 14px, 좌우 28px
- 그림자 없음. 마우스 호버 시 살짝 어두워지는 단순 배경색 전환만 허용합니다.

### 2. 영역별 태그 (Tags)
상태나 우열을 나타내지 않고 아이의 영역별 특성을 안내하는 알약형 태그입니다.
- 형태: `rounded-full`, 패딩 상하 6px, 좌우 14px, 텍스트 14px 중간 굵기
- 마음 건강: 배경 `#E6E6FC`, 텍스트 `#3B3BB3`
- 자기 인식 및 조절: 배경 `#EFE8FD`, 텍스트 `#4B2E91`
- 타인과 긍정적 관계: 배경 `#EEFBC4`, 텍스트 `#3A4A00`
- 건강한 공동체: 배경 `#DDF4F6`, 텍스트 `#0F4A52`

### 3. 진행 단계 표시기 (Step Indicator)
- 비활성 단계: 배경 `#FFFFFF`, 텍스트 `#6B6F80`, `rounded-full`
- 활성 단계: 배경 `#E6E6FC`, 텍스트 `#3B3BB3`, `rounded-full`, 굵은 텍스트
- 숫자 대신 '1단계: 마음 살피기', '2단계: 관계 맺기'와 같은 온전한 한국어 단계명을 표기합니다.

### 4. 영역별 분포 막대 (Distribution Bar)
점수나 백분율 수치 대신 아이의 정서적 시간 배분 및 관심 영역을 시각화하는 단순 단색 막대입니다.
- 형태: 높이 8px 또는 12px의 둥근 단색 바 (`rounded-full`)
- 막대 색상: `#8C8CF0`(마음 건강), `#C8B6FA`(자기 인식 및 조절), `#C4F23A`(타인과 긍정적 관계), `#7AD7E0`(건강한 공동체)
- 금지: 꺾은선 추세 그래프, 등급 구분선, 백분율 수치 표기를 엄격히 금지합니다.

### 5. 포인트 컨테이너 (아이 발화 인용 및 관찰 알림 상자)
- 배경: `#EFE8FD`
- 텍스트: `#3A1245`, 16px
- 모서리: `rounded-[16px]`
- 패딩: 20px
- 아이의 구체적인 말과 행동, 관찰자의 따뜻한 피드백을 기록하는 영역으로 활용합니다.

### 6. 입력 필드 및 체크박스
- 입력 필드: 배경 `#F6F7FA`, 테두리 없음, 모서리 `rounded-[12px]`, 본문 텍스트 `#1B1830`, 플레이스홀더 `#6B6F80`
- 선택 시 테두리 대신 `#8C8CF0` 색상의 2px 단색 외곽선만 허용합니다.
- 체크박스: 활성 시 단색 `#8C8CF0` 바탕에 백색 체크 표시, `rounded-[6px]`.

### 7. 관찰 기록 카드 (Card)
- 배경: `#FFFFFF`
- 모서리: `rounded-[18px]`
- 내부 보조 영역: `#F6F7FA` 바탕의 세부 블록을 활용하여 발화 내용과 행동 관찰 일지를 정갈하게 정리합니다.
- 그림자는 사용하지 않으며(`#F1F2F6` 바탕과의 명도 대비 활용), 프로필 사진 대신 아이의 성명만 텍스트로 명료하게 표기합니다.