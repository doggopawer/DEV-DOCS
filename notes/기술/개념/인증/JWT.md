# JWT

## 무엇을 의미하는가?

**JWT(JSON Web Token)**는 발급자, 사용자, 대상, 만료 시간 같은 정보(claim)를 전달하는 토큰 형식이다.

## 왜 필요한가?

발급한 쪽이 어떤 정보를 전달했고 받는 쪽이 그 내용을 어떻게 검사할지 정해진 형식으로 맞출 수 있다.

## 어떻게 동작하는가?

여기서 보는 서명이나 MAC을 붙인 JWT는 세 부분으로 나뉜다. [JWT 표준](https://www.rfc-editor.org/rfc/rfc7519.html#section-3) · [JWS 직렬화](https://www.rfc-editor.org/rfc/rfc7515.html#section-3.1)

```text
인코딩된 헤더 . 인코딩된 본문 . 서명 또는 MAC
```

헤더에는 알고리즘 같은 처리 정보가 있고, 본문에는 발급자가 전달하는 정보가 있다. Base64url로 인코딩된 헤더와 본문은 다시 읽을 수 있다. HTTPS는 전송 구간을 보호한다. 토큰 자체의 내용을 숨겨야 한다면 별도로 암호화한다.

> [!info]- JWT는 어떤 키로 검사할까?
>
> - **RS256**은 개인키로 서명하고 공개키로 검증한다.
> - **HS256**은 검증하는 쪽도 같은 비밀값을 가진 HMAC 방식이다.
>
> JWT가 어떤 키와 검증 규칙을 쓰는지는 발급자와 검증하는 서비스가 결정한다. 제공자의 ID 토큰도 JWT이고, 서비스가 발급하는 토큰에도 이 형식을 쓸 수 있다. 받는 쪽은 각각의 발급자·용도·대상·시간과 알고리즘을 확인한다. [JWT 알고리즘](https://www.rfc-editor.org/rfc/rfc7518.html#section-3) · [JWT 용도별 검증 규칙](https://www.rfc-editor.org/rfc/rfc8725.html#section-3.12)
