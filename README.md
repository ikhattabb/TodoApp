# Grove — تطبيق المهام

واجهة React وTypeScript مرتبطة بخادم ASP.NET Core 10. يمكنك إضافة المهام وتعديلها وحذفها وتغيير حالتها والبحث فيها وترتيبها. تبدأ الصفحة بالعربية، ويمكنك تغيير اللغة والمظهر من أعلى الصفحة.

## التشغيل السريع

ثبّت [‎.NET 10 SDK من Microsoft](https://dotnet.microsoft.com/en-us/download/dotnet/10.0)، ثم افتح مجلد `TodoApp` الذي يحتوي على `TodoApi` و`Client` في VS Code. من الطرفية شغّل الأمر التالي.

```sh
dotnet run --project TodoApi
```

افتح [الصفحة الرئيسية](http://localhost:5000) بعد ظهور `Now listening on` في الطرفية. لإيقاف التطبيق اضغط `Ctrl+C`.

الواجهة مبنية مسبقًا داخل `TodoApi/wwwroot`، لذلك يكفي الأمر السابق لتشغيل المشروع كاملًا. لا تحتاج إلى تثبيت Node.js إلا إذا أردت تطوير الواجهة أو إعادة بنائها.

## أين تُحفظ المهام؟

عند أول تغيير ينشئ الخادم ملف `TodoApi/todos.json`. تُحفظ المهام فيه وتعود عند تشغيل التطبيق مرة أخرى. إذا كان لديك ملف مهام سابق بنفس الصيغة، أوقف الخادم قبل وضعه بجانب `Program.cs`.

هذه النسخة مخصصة للاستخدام المحلي. كل من يصل إلى الخادم يستخدم قائمة المهام نفسها، ولا توجد حسابات أو صلاحيات منفصلة.

## تعديل الواجهة

استخدم [Node.js 24](https://nodejs.org/en/download) مع npm. من مجلد المشروع افتح طرفيتين.

في الطرفية الأولى شغّل الخادم واتركه يعمل.

```sh
dotnet run --project TodoApi
```

في الطرفية الثانية ثبّت الحزم من ملف القفل ثم شغّل Vite.

```sh
cd Client
npm ci
npm run dev
```

افتح [واجهة التطوير](http://localhost:5173) لمشاهدة التعديلات مباشرة. يحوّل Vite الطلبات التي تبدأ بـ `/api` إلى الخادم على المنفذ `5000`. إذا غيّرت منفذ الخادم، حدّثه أيضًا في [إعدادات Vite](Client/vite.config.ts).

لتحديث الواجهة التي يقدّمها الخادم على المنفذ `5000`، شغّل الأمر التالي داخل `Client` بعد التعديل، ثم حدّث الصفحة.

```sh
npm run build
```

يفحص هذا الأمر TypeScript ثم يستبدل محتويات `TodoApi/wwwroot` بالنسخة المبنية. احتفظ بتعديلاتك في `Client/src` والملفات الثابتة في `Client/public`.

## تتبّع الربط بين الواجهة والخادم

| الملف | دوره |
|---|---|
| [App.tsx](Client/src/App.tsx) | يستقبل إدخال المستخدم ويستدعي عملية الإضافة أو التحديث أو الحذف. |
| [useTodos.ts](Client/src/useTodos.ts) | يدير حالة القائمة والتحميل والأخطاء، ويحدّث البيانات بعد نجاح الطلب. |
| [api.ts](Client/src/api.ts) | يعرّف أنواع TypeScript ويرسل طلبات HTTP باستخدام `fetch`. |
| [TodoEndpoints.cs](TodoApi/Endpoints/TodoEndpoints.cs) | يستقبل الطلبات ويتحقق من المدخلات. |
| [TodoStore.cs](TodoApi/Models/TodoStore.cs) | يقرأ المهام ويحفظ التغييرات في ملف JSON. |
| [Program.cs](TodoApi/Program.cs) | يشغّل واجهة React ومسارات API من نفس الخادم. |

مثلًا، عند إنشاء مهمة ترسل الواجهة `POST /api/todos` ومعه العنوان والحالة. يعيد الخادم المهمة مع رقمها وتاريخ إنشائها. وعند تحديدها كمكتملة ترسل الواجهة `PUT /api/todos/{id}` بالعنوان والحالة الجديدة.

يمكنك فتح [بيانات المهام](http://localhost:5000/api/todos) ومراجعة [توثيق المسارات](TodoApi/README.md) أو تجربة [طلبات HTTP](TodoApi/requests.http). تُنفّذ الواجهة البحث والفلترة والترتيب محليًا بعد جلب القائمة حتى تظلّ إحصائيات جميع المهام ظاهرة.

## مراجع رسمية

- [تشغيل مشروع ‎.NET](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-run)
- [تقديم الملفات الثابتة في ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/static-files?view=aspnetcore-10.0)
- [استخدام TypeScript مع React](https://react.dev/learn/typescript)
- [إعداد خادم التطوير في Vite](https://vite.dev/config/server-options.html#server-proxy)
