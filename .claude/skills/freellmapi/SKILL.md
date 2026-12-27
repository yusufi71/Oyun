# freellmapi Skill

Açıklama: `freellmapi` LLM providers API'si ile entegrasyon ve komutlar.

Kullanım: `/freellmapi [komut]`

## Kullanılabilir Komutlar

### `/freellmapi providers`
Mevcut LLM sağlayıcılarını ve model endpoint'lerini listeler.

```
Usage: /freellmapi providers
```

### `/freellmapi route [path]`
Özel bir API route'ü oluşturur. `freellmapi`'nin routing sistemini kullanır.

```
Usage: /freellmapi route <path>
Örnek: /freellmapi route /v1/chat
```

### `/freellmapi status`
`freellmapi` konfigürasyonunun ve bağlamının durumunu kontrol eder.

```
Usage: /freellmapi status
```

### `/freellmapi help`
Bu skill'in yardım metnini gösterir.

```
Usage: /freellmapi help
```

## Nasıl Kurulur

1. Bu dosyayı `.claude/skills/freellmapi/SKILL.md` olarak kaydedin
2. Claude Code'yu yeniden başlattırın
3. `/freellmapi` komutunu kullanın

## İlişkili Dosyalar

- `.claude/settings.json` - Ayarlar ve izinler
- `.claude/keybindings.json` - Kısayollar

## Örnek Kullanım

```
> /freellmapi providers
Available LLM providers:
- openai
- anthropic
- google
- ...

> /freellmapi route /v1/test
Route created successfully at /v1/test
```