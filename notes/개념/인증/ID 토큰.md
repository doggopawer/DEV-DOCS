# ID 토큰

## 무엇을 의미하는가?

**ID 토큰(ID token)**은 로그인 제공자가 누구를 인증했는지 앱에 전달하는 OIDC의 [JWT](JWT.md)다.

## 왜 필요한가?

책 기록 사이트는 구글에서 확인한 사용자가 누구인지 전달받아야 자기 사이트의 회원을 찾을 수 있다. 사이트 서버는 ID 토큰이 자기 앱에 발급된 유효한 로그인 결과인지 확인한다.

## 어떻게 동작하는가?

인가 코드 방식에서는 앱 서버가 코드를 교환한 응답으로 받는다. 액세스 토큰은 허락받은 API를 호출할 때 사용한다. [OIDC ID 토큰](https://openid.net/specs/openid-connect-core-1_0.html#IDToken) · [인가 코드 방식](https://openid.net/specs/openid-connect-core-1_0.html#CodeFlowSteps)

서명된 ID 토큰을 검증하는 예에서 확인 항목은 다음과 같다. [ID 토큰 검증](https://openid.net/specs/openid-connect-core-1_0.html#IDTokenValidation)

| 확인할 값 | 확인하는 내용 |
| --- | --- |
| 서명 | 신뢰하는 키와 허용한 알고리즘으로 확인했을 때 받은 내용과 일치하는가? |
| `iss` | 기대한 로그인 제공자가 발급했는가? |
| `aud` | 우리 앱을 대상으로 한 결과인가? |
| `exp` | 만료 시간이 지나지 않았는가? |
| `nonce` | 로그인 요청에 보냈다면 같은 값이 돌아왔는가? |

> [!info]- 서명이 맞아도 토큰을 거절할 수 있을까?
>
> 예를 들어 서명이 맞아도 다른 앱에 발급한 결과라면 `aud` 검사에서 거절된다. 검증을 마치면 `sub`를 읽어 [우리 계정과 연결](%EC%99%B8%EB%B6%80%20%EA%B3%84%EC%A0%95%20%EC%97%B0%EA%B2%B0.md)한다.
