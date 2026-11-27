---
name: 정서적 지지 기반 안내 인터페이스
colors:
  surface: '#fcf8ff'
  surface-dim: '#dcd6f7'
  surface-bright: '#fcf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f7f1ff'
  surface-container: '#f1ebff'
  surface-container-high: '#ebe5ff'
  surface-container-highest: '#e5deff'
  on-surface: '#1b1830'
  on-surface-variant: '#4d444d'
  inverse-surface: '#312d47'
  inverse-on-surface: '#f4eeff'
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
  background: '#fcf8ff'
  on-background: '#1b1830'
  surface-variant: '#e5deff'
typography:
  headline-lg:
    fontFamily: Noto Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 44px
  headline-lg-mobile:
    fontFamily: Noto Sans
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 36px
  headline-md:
    fontFamily: Noto Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 34px
  headline-sm:
    fontFamily: Noto Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 30px
  body-lg:
    fontFamily: Noto Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Noto Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-strong:
    fontFamily: Noto Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 26px
  label-lg:
    fontFamily: Noto Sans
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
  label-md:
    fontFamily: Noto Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 22px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.5rem
  space-sm: 0.75rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

본 디자인 시스템은 아동과 청소년의 내면 성장 및 상호작용 기록을 차분하고 섬세하게 담아내는 정서 지원 플랫폼을 위해 설계되었습니다. 평가나 서열화를 엄격히 배제하며, 순수한 관찰과 따뜻한 지지를 시각화하는 데 집중합니다.

### 핵심 감정 및 태도
- **비평가적 접근**: 점수화, 백분율, 성적, 비교형 지표를 일체 사용하지 않으며 아동의 말과 상태를 있는 그대로 존중합니다.
- **안정감과 정온성**: 시각적 자극을 최소화하여 사용자가 피로감 없이 기록에 집중할 수 있는 차분한 환경을 조성합니다.
- **명료한 구조화**: 그라디언트나 장식 요소를 배제하고 평면적 대비와 절제된 톤 분할만으로 정보의 위계를 구현합니다.

### 조형적 양식 (Flat Minimal Clarity)
그림자(Drop Shadow)를 배제하고 면과 면의 순수한 명도 대비만으로 깊이를 표현합니다. 본문 영역은 부드럽고 넉넉한 곡률의 직사각형 카드로 분할하며, 행동을 유도하는 요소(버튼, 태그, 단계 표시기)는 완전한 알약 형태(Pill-shaped)로 일관되게 규정하여 인지적 명확성을 극대화합니다.

## Colors

규정된 팔레트 외의 어떠한 보조 색상이나 그라디언트도 추가하지 않습니다. 긍정/부정을 암시하는 적색이나 녹색의 평가적 신호등 체계를 사용하지 않으며, 지정된 범주형 색채 조합만을 정확한 용도에 맞춰 적용합니다.

### 배경 및 구조
- **전역 배경 (`#F1F2F6`)**: 뷰포트 전체의 기본 바탕색으로, 카드 영역과의 은은한 대비를 제공합니다.
- **카드 및 사이드바 (`#FFFFFF`)**: 독립된 콘텐츠 묶음 및 주요 탐색 바의 배경색입니다.
- **내부 보조 영역 (`#F6F7FA`)**: 카드 내부에서 섹션을 구분하거나 덜 강조되어야 하는 보조 정보 컨테이너의 바탕색입니다.

### 텍스트
- **기본 본문 텍스트 (`#1B1830`)**: 최적의 가독성을 보장하는 고대비 주 텍스트 색상입니다.
- **보조 텍스트 (`#6B6F80`)**: 메타데이터, 보조 설명, 라벨 등에 사용하는 중간 명도의 색상입니다.

### 상호작용 및 주요 액션
- **주요 실행 버튼 (`#3A1245` 배경 / `#FFFFFF` 텍스트)**: 화면 내 가장 중요한 결정적 액션 버튼에 적용합니다.
- **액센트 (`#8C8CF0`)**: 체크박스 선택 시 채움 색상, 텍스트 링크, 주요 선택 인디케이터에 활용합니다.
- **선택된 단계 (`#E6E6FC` 배경 / `#3B3BB3` 텍스트)**: 프로세스 진행 단계나 활성화된 탭 표시에 적용합니다.
- **강조 영역 (`#EFE8FD` 배경 / `#3A1245` 텍스트)**: 아동의 인용구 발언, 주요 안내 박스에 적용합니다.

### 4대 영역 태그 및 상태 바 (Category Tags & Bars)
각 정서·발달 영역은 지정된 배경, 텍스트, 바 색상을 정확히 세트로 일치시켜 구성합니다.
1. **마음 건강**: 배경 `#E6E6FC`, 텍스트 `#3B3BB3`, 인디케이터 바 `#8C8CF0`
2. **자기 인식 및 조절**: 배경 `#EFE8FD`, 텍스트 `#4B2E91`, 인디케이터 바 `#C8B6FA`
3. **타인과 긍정적 관계**: 배경 `#EEFBC4`, 텍스트 `#3A4A00`, 인디케이터 바 `#C4F23A`
4. **건강한 공동체**: 배경 `#DDF4F6`, 텍스트 `#0F4A52`, 인디케이터 바 `#7AD7E0`

## Typography

본 디자인 시스템은 한글 가독성과 정보 전달의 정밀함을 최우선으로 고려하여 깔끔한 고딕 계열(Pretendard, Noto Sans KR, system-ui)을 적용합니다. 

### 타이포그래피 규칙
- **최소 폰트 크기 준수**: 사용성 기준에 따라 본문 및 라벨 텍스트의 크기는 예외 없이 16px 이상을 유지합니다. 16px 미만의 초소형 캡션은 정보의 소외를 막기 위해 완전히 배제합니다.
- **순수 한글 표기**: 인터페이스 내 모든 버튼, 타이틀, 레이블, 안내문에는 영문을 혼용하지 않으며 일관된 순수 한글 용어를 사용합니다.
- **행간 확보**: 긴 서술형 관찰 기록이나 아동의 발화 인용문이 피로감 없이 읽히도록 최소 1.5배(16px 기준 26px) 이상의 넉넉한 줄 높이를 설정합니다.

## Elevation & Depth

본 시스템은 일체의 그림자(Drop Shadows) 및 흐림 효과(Blur / Glassmorphism)를 완전히 배제합니다. 깊이감과 층위의 구별은 명확한 배경색의 평면적 대비(Tonal Separation)를 통해서만 표현합니다.

### 평면 층위 계층 (Elevation Tiers)
1. **기저층 (Base Canvas)**: 전역 배경 `#F1F2F6` 위에 모든 모듈이 얹힙니다.
2. **콘텐츠 평면 (Content Tier)**: 기본 카드 및 사이드바 영역 `#FFFFFF`가 기저층과의 명도차(8% 차이)를 통해 떠오르는 구조를 생성합니다. 별도의 테두리 선 없이도 명확한 경계가 생성됩니다.
3. **내부 보조 평면 (Nested Sub-tier)**: 카드 내에서 구분이 필요한 목록 영역, 보조 정보 블록은 `#F6F7FA`를 적용하여 카드 바탕색과 자연스럽게 분리합니다.
4. **강조 평면 (Highlight Tier)**: 아동의 인용 문구, 중요한 주의 사항 박스는 `#EFE8FD`로 채워 시선이 즉각 닿도록 설정합니다.

## Shapes

형태 언어는 안정감과 단정함을 부여하는 카드 곡률과, 즉각적인 행동성을 전달하는 완전한 알약형(Pill shape)의 엄격한 이원화 규칙을 따릅니다.

### 형태 적용 원칙
- **카드 및 모달 프레임**: 정확히 `18px`의 둥근 모서리(`rounded-[18px]`)를 고정 적용합니다. 하위 내부 컨테이너(`#F6F7FA` 또는 `#EFE8FD`) 역시 카드의 모서리 곡률과 조화를 이루도록 12px~14px의 곡률을 유지합니다.
- **인터랙션 및 식별 컴포넌트**: 모든 버튼, 태그, 선택된 단계 인디케이터, 상태 표시는 예외 없이 완전한 알약형(`rounded-full`, 9999px)으로 처리합니다.
- **기하학적 일관성**: 각진 직사각형 버튼이나 반원 형태가 깨진 모서리는 사용하지 않습니다.

## Components

어떠한 사진, 삽화(일러스트레이션), 프로필 이미지도 사용하지 않으며, 그래프나 차트 대신 텍스트와 범주 바를 통한 정갈한 기록 방식을 채택합니다.

### 1. 버튼 (Buttons)
- **주요 실행 버튼**: 배경 `#3A1245`, 텍스트 `#FFFFFF`. `rounded-full` 형태. 상하 패딩 12px, 좌우 패딩 24px 이상을 유지하며, 16px의 볼드한 텍스트로 명료한 결정을 유도합니다. 그림자는 없습니다.
- **보조 버튼**: 배경 `#F6F7FA`, 텍스트 `#1B1830`, 테두리 없음, `rounded-full`.
- **비활성 상태**: 배경 `#E5E7EB`, 텍스트 `#6B6F80`.

### 2. 범주 태그 (Category Tags)
완전한 알약형(`rounded-full`)에 좌측 또는 상단에 4px 너비의 바(Bar)를 결합하거나 단독 배지로 표시합니다.
- **마음 건강**: 배경 `#E6E6FC`, 텍스트 `#3B3BB3` (바 색상 `#8C8CF0`)
- **자기 인식 및 조절**: 배경 `#EFE8FD`, 텍스트 `#4B2E91` (바 색상 `#C8B6FA`)
- **타인과 긍정적 관계**: 배경 `#EEFBC4`, 텍스트 `#3A4A00` (바 색상 `#C4F23A`)
- **건강한 공동체**: 배경 `#DDF4F6`, 텍스트 `#0F4A52` (바 색상 `#7AD7E0`)

### 3. 단계 표시기 (Step Indicator)
- **선택된 단계**: 배경 `#E6E6FC`, 텍스트 `#3B3BB3`, 형태 `rounded-full`, 폰트 16px 굵게.
- **대기/미선택 단계**: 배경 `#F6F7FA`, 텍스트 `#6B6F80`, 형태 `rounded-full`.

### 4. 입력 필드 및 체크박스 (Inputs & Checkboxes)
- **입력 필드**: 배경 `#F6F7FA`, 텍스트 `#1B1830`, 곡률 `rounded-[12px]`, 선(Border) 없이 면 분할 사용. 포커스 시 테두리 색상 `#8C8CF0` 1.5px 적용.
- **체크박스 & 라디오 버튼**: 선택 시 채움 색상 `#8C8CF0`, 체크 표시는 `#FFFFFF`. 비선택 시 배경 `#F6F7FA`에 테두리 `#6B6F80`.

### 5. 카드 (Cards)
- 바탕 `#FFFFFF`, 곡률 `18px`(`rounded-[18px]`), 그림자 절대 없음.
- 내부 구역 분할 시 라인 대신 `#F6F7FA` 배경 블록을 삽입하여 단락을 정돈합니다.

### 6. 강조 및 인용 영역 (Highlight / Notice Box)
- 아동의 구체적 발언이나 지도자의 중요 관찰 메모 영역은 배경 `#EFE8FD`, 텍스트 `#3A1245`로 구성된 독립 박스로 표시하며, 곡률은 14px를 부여합니다.