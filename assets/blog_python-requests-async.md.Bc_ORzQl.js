import{_ as n,c as a,o as e,ae as p}from"./chunks/framework.Cd-3tpCq.js";const h=JSON.parse('{"title":"如何将 Python 的 requests 库变成一个异步HTTP库","description":"","frontmatter":{},"headers":[],"relativePath":"blog/python-requests-async.md","filePath":"blog/python-requests-async.md"}'),t={name:"blog/python-requests-async.md"};function l(i,s,o,r,c,u){return e(),a("div",null,s[0]||(s[0]=[p(`<h1 id="如何将-python-的-requests-库变成一个异步http库" tabindex="-1">如何将 Python 的 requests 库变成一个异步HTTP库 <a class="header-anchor" href="#如何将-python-的-requests-库变成一个异步http库" aria-label="Permalink to &quot;如何将 Python 的 requests 库变成一个异步HTTP库&quot;">​</a></h1><p>2014-10</p><p>requests库是python一个优秀的HTTP库，使用它可以非常简单地执行HTTP的各种操作，例如GET、POST等。不过，这个库所执行的网络请求都是同步了，即cpu发出请求指令后，IO执行发送和等待等操作，在这段IO执行的时间里，cpu什么也不做，这样cpu的计算能力就被浪费了。所以，可以尝试把网络请求修改为异步的，也就是在IO发挥作用的这段时间，CPU去做这个程序里的其他事情，等IO收到响应的数据，CPU回来处理。下面介绍一下如何将requests变成一个异步HTTP库。</p><h2 id="requests" tabindex="-1">requests <a class="header-anchor" href="#requests" aria-label="Permalink to &quot;requests&quot;">​</a></h2><p>安装：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>sudo pip install requests</span></span></code></pre></div><p>一个获取页面的示例（test01.py）：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>## -*- coding: utf-8 -*- </span></span>
<span class="line"><span></span></span>
<span class="line"><span>import sys</span></span>
<span class="line"><span>reload(sys)</span></span>
<span class="line"><span>sys.setdefaultencoding(&#39;utf-8&#39;) </span></span>
<span class="line"><span></span></span>
<span class="line"><span>import requests</span></span>
<span class="line"><span>r = requests.get(&#39;http://letiantian.xyz/&#39;)</span></span>
<span class="line"><span>print r.text</span></span></code></pre></div><p>如果网络没问题，会获取<code>http://letiantian.xyz/</code>页面的html代码。</p><h2 id="gevent" tabindex="-1">gevent <a class="header-anchor" href="#gevent" aria-label="Permalink to &quot;gevent&quot;">​</a></h2><blockquote><p>gevent is a coroutine-based Python networking library that uses greenlet to provide a high-level synchronous API on top of the libev event loop.</p></blockquote><p>话是这样说，gevent的效果是异步的。</p><p>安装：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>sudo pip install gevent</span></span></code></pre></div><p>不使用gevent，test02.py代码为：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>## -*- coding: utf-8 -*- </span></span>
<span class="line"><span></span></span>
<span class="line"><span>import sys</span></span>
<span class="line"><span>reload(sys)</span></span>
<span class="line"><span>sys.setdefaultencoding(&#39;utf-8&#39;) </span></span>
<span class="line"><span></span></span>
<span class="line"><span>import urllib2</span></span>
<span class="line"><span></span></span>
<span class="line"><span>urls = [&quot;http://letiantian.xyz/&quot;] *10</span></span>
<span class="line"><span></span></span>
<span class="line"><span>def get_content(url):</span></span>
<span class="line"><span>	data = urllib2.urlopen(url).read()</span></span>
<span class="line"><span>	return data</span></span>
<span class="line"><span></span></span>
<span class="line"><span>for url in urls:</span></span>
<span class="line"><span>	get_content(url)</span></span></code></pre></div><p>使用gevent，test03.py代码为：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>## -*- coding: utf-8 -*- </span></span>
<span class="line"><span></span></span>
<span class="line"><span>import sys</span></span>
<span class="line"><span>reload(sys)</span></span>
<span class="line"><span>sys.setdefaultencoding(&#39;utf-8&#39;) </span></span>
<span class="line"><span></span></span>
<span class="line"><span>import gevent</span></span>
<span class="line"><span>from gevent import monkey</span></span>
<span class="line"><span>monkey.patch_socket()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>import urllib2</span></span>
<span class="line"><span></span></span>
<span class="line"><span>urls = [&quot;http://letiantian.xyz/&quot;] *10</span></span>
<span class="line"><span></span></span>
<span class="line"><span>def get_content(url):</span></span>
<span class="line"><span>	data = urllib2.urlopen(url).read()</span></span>
<span class="line"><span>	return data</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>jobs = [gevent.spawn(get_content, url) for url in urls]</span></span>
<span class="line"><span>gevent.joinall(jobs)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>## print jobs[0].value</span></span></code></pre></div><p>比较两者的运行时间：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>zsh &gt;&gt; time  python test02.py </span></span>
<span class="line"><span>python test02.py  0.05s user 0.02s system 0% cpu 7.362 total</span></span>
<span class="line"><span>zsh &gt;&gt; time  python test03.py</span></span>
<span class="line"><span>python test03.py  0.06s user 0.01s system 3% cpu 2.100 total</span></span></code></pre></div><p>可见，使用gevent时，cpu利用率较高，且程序速度也较快（3倍速度，也可能更快）。</p><h2 id="grequests库-使用gevent封装requests" tabindex="-1">grequests库：使用gevent封装requests <a class="header-anchor" href="#grequests库-使用gevent封装requests" aria-label="Permalink to &quot;grequests库：使用gevent封装requests&quot;">​</a></h2><p>安装：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>sudo pip install grequests</span></span></code></pre></div><p>使用grequests库，test04.py代码如下：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>## -*- coding: utf-8 -*- </span></span>
<span class="line"><span></span></span>
<span class="line"><span>import sys</span></span>
<span class="line"><span>reload(sys)</span></span>
<span class="line"><span>sys.setdefaultencoding(&#39;utf-8&#39;) </span></span>
<span class="line"><span></span></span>
<span class="line"><span>import grequests</span></span>
<span class="line"><span></span></span>
<span class="line"><span>urls = [&quot;http://letiantian.xyz/&quot;] *10</span></span>
<span class="line"><span>reqs = [grequests.get(url) for url in urls ]</span></span>
<span class="line"><span>response = grequests.map(reqs)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>response0 = response[0]</span></span>
<span class="line"><span></span></span>
<span class="line"><span>## print response0.text</span></span></code></pre></div><p>运行时间：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>zsh &gt;&gt; time  python test04.py</span></span>
<span class="line"><span>python test04.py  0.13s user 0.06s system 10% cpu 1.698 total</span></span></code></pre></div><p>grequests库存放在<a href="https://github.com/kennethreitz/grequests" target="_blank" rel="noreferrer">https://github.com/kennethreitz/grequests</a>，代码很少，很容易看懂。</p><p><strong>下面结合grequests的源码分析一下test04.py。</strong><code>grequests.get(url)</code>其实就是<code>grequests.AsyncRequest(&#39;GET&#39;, url)</code>，grequests中是使用了<code>functools.partial</code>对此进行了转换。 类<code>AsyncRequest</code>的<code>__init__</code>函数做了一些初始化函数，self.url就是初始化该对象时给出的url，self.session是一个requests.Session()对象。 类<code>AsyncRequest</code>有一个send()方法，该方法就是调用self.session的request方法，将请求结果放入self.response中。 <code>grequests</code>下也有一个send方法，其内容是：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>def send(r, pool=None, stream=False):</span></span>
<span class="line"><span>    if pool != None:</span></span>
<span class="line"><span>        return pool.spawn(r.send, stream=stream)</span></span>
<span class="line"><span>    return gevent.spawn(r.send, stream=stream)</span></span></code></pre></div><p>pool是gevent.pool.Pool的一个实例，用来管理一组greenlet。无论是pool.spawn还是gevent.spawn都是负责执行异步请求。</p><p>上面的说通了，那么grequests下的map函数也好理解了。</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>def map(requests, stream=False, size=None, exception_handler=None):</span></span>
<span class="line"><span>    requests = list(requests)</span></span>
<span class="line"><span>    pool = Pool(size) if size else None</span></span>
<span class="line"><span>    jobs = [send(r, pool, stream=stream) for r in requests]</span></span>
<span class="line"><span>    gevent.joinall(jobs)</span></span>
<span class="line"><span>    ret = []</span></span>
<span class="line"><span>    for request in requests:</span></span>
<span class="line"><span>        if request.response:</span></span>
<span class="line"><span>            ret.append(request.response)</span></span>
<span class="line"><span>        elif exception_handler:</span></span>
<span class="line"><span>            exception_handler(request, request.exception)</span></span>
<span class="line"><span>    return ret</span></span></code></pre></div><p>后面贴了grequests的源码。</p><h2 id="requests-futures库" tabindex="-1">requests-futures库 <a class="header-anchor" href="#requests-futures库" aria-label="Permalink to &quot;requests-futures库&quot;">​</a></h2><p><a href="https://github.com/ross/requests-futures" target="_blank" rel="noreferrer">requests-futures库</a>也是将requests库封装成了一个异步库，不过使用的是python3中的新特性（在python2中也能使用，但需要额外安装futures库），实现得也很简单，此处就不介绍了。</p><h2 id="参考" tabindex="-1">参考 <a class="header-anchor" href="#参考" aria-label="Permalink to &quot;参考&quot;">​</a></h2><p><a href="http://www.gevent.org/" target="_blank" rel="noreferrer">http://www.gevent.org/</a><a href="https://github.com/kennethreitz/grequests" target="_blank" rel="noreferrer">https://github.com/kennethreitz/grequests</a><a href="http://www.gevent.org/gevent.monkey.html#gevent.monkey.patch_all" target="_blank" rel="noreferrer">http://www.gevent.org/gevent.monkey.html#gevent.monkey.patch_all</a><a href="https://github.com/ross/requests-futures" target="_blank" rel="noreferrer">https://github.com/ross/requests-futures</a><a href="https://pypi.python.org/pypi/futures" target="_blank" rel="noreferrer">https://pypi.python.org/pypi/futures</a><a href="http://www.2cto.com/kf/201308/232824.html" target="_blank" rel="noreferrer">http://www.2cto.com/kf/201308/232824.html</a><a href="http://www.gevent.org/gevent.pool.html" target="_blank" rel="noreferrer">http://www.gevent.org/gevent.pool.html</a></p><h2 id="grequests的源码" tabindex="-1">grequests的源码 <a class="header-anchor" href="#grequests的源码" aria-label="Permalink to &quot;grequests的源码&quot;">​</a></h2><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>## -*- coding: utf-8 -*-</span></span>
<span class="line"><span></span></span>
<span class="line"><span>&quot;&quot;&quot;</span></span>
<span class="line"><span>grequests</span></span>
<span class="line"><span>~~~~~~~~~</span></span>
<span class="line"><span></span></span>
<span class="line"><span>This module contains an asynchronous replica of \`\`requests.api\`\`, powered</span></span>
<span class="line"><span>by gevent. All API methods return a \`\`Request\`\` instance (as opposed to</span></span>
<span class="line"><span>\`\`Response\`\`). A list of requests can be sent with \`\`map()\`\`.</span></span>
<span class="line"><span>&quot;&quot;&quot;</span></span>
<span class="line"><span>from functools import partial</span></span>
<span class="line"><span></span></span>
<span class="line"><span>try:</span></span>
<span class="line"><span>    import gevent</span></span>
<span class="line"><span>    from gevent import monkey as curious_george</span></span>
<span class="line"><span>    from gevent.pool import Pool</span></span>
<span class="line"><span>except ImportError:</span></span>
<span class="line"><span>    raise RuntimeError(&#39;Gevent is required for grequests.&#39;)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>## Monkey-patch.</span></span>
<span class="line"><span>curious_george.patch_all(thread=False, select=False)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>from requests import Session</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>__all__ = (</span></span>
<span class="line"><span>    &#39;map&#39;, &#39;imap&#39;,</span></span>
<span class="line"><span>    &#39;get&#39;, &#39;options&#39;, &#39;head&#39;, &#39;post&#39;, &#39;put&#39;, &#39;patch&#39;, &#39;delete&#39;, &#39;request&#39;</span></span>
<span class="line"><span>)</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>class AsyncRequest(object):</span></span>
<span class="line"><span>    &quot;&quot;&quot; Asynchronous request.</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    Accept same parameters as \`\`Session.request\`\` and some additional:</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    :param session: Session which will do request</span></span>
<span class="line"><span>    :param callback: Callback called on response.</span></span>
<span class="line"><span>                     Same as passing \`\`hooks={&#39;response&#39;: callback}\`\`</span></span>
<span class="line"><span>    &quot;&quot;&quot;</span></span>
<span class="line"><span>    def __init__(self, method, url, **kwargs):</span></span>
<span class="line"><span>        #: Request method</span></span>
<span class="line"><span>        self.method = method</span></span>
<span class="line"><span>        #: URL to request</span></span>
<span class="line"><span>        self.url = url</span></span>
<span class="line"><span>        #: Associated \`\`Session\`\`</span></span>
<span class="line"><span>        self.session = kwargs.pop(&#39;session&#39;, None)</span></span>
<span class="line"><span>        if self.session is None:</span></span>
<span class="line"><span>            self.session = Session()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        callback = kwargs.pop(&#39;callback&#39;, None)</span></span>
<span class="line"><span>        if callback:</span></span>
<span class="line"><span>            kwargs[&#39;hooks&#39;] = {&#39;response&#39;: callback}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        #: The rest arguments for \`\`Session.request\`\`</span></span>
<span class="line"><span>        self.kwargs = kwargs</span></span>
<span class="line"><span>        #: Resulting \`\`Response\`\`</span></span>
<span class="line"><span>        self.response = None</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    def send(self, **kwargs):</span></span>
<span class="line"><span>        &quot;&quot;&quot;</span></span>
<span class="line"><span>        Prepares request based on parameter passed to constructor and optional \`\`kwargs\`\`\`.</span></span>
<span class="line"><span>        Then sends request and saves response to :attr:\`response\`</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        :returns: \`\`Response\`\`</span></span>
<span class="line"><span>        &quot;&quot;&quot;</span></span>
<span class="line"><span>        merged_kwargs = {}</span></span>
<span class="line"><span>        merged_kwargs.update(self.kwargs)</span></span>
<span class="line"><span>        merged_kwargs.update(kwargs)</span></span>
<span class="line"><span>        try:</span></span>
<span class="line"><span>            self.response =  self.session.request(self.method,</span></span>
<span class="line"><span>                                                self.url, **merged_kwargs)</span></span>
<span class="line"><span>        except Exception as e:</span></span>
<span class="line"><span>            self.exception = e</span></span>
<span class="line"><span>        return self</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>def send(r, pool=None, stream=False):</span></span>
<span class="line"><span>    &quot;&quot;&quot;Sends the request object using the specified pool. If a pool isn&#39;t</span></span>
<span class="line"><span>    specified this method blocks. Pools are useful because you can specify size</span></span>
<span class="line"><span>    and can hence limit concurrency.&quot;&quot;&quot;</span></span>
<span class="line"><span>    if pool != None:</span></span>
<span class="line"><span>        return pool.spawn(r.send, stream=stream)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    return gevent.spawn(r.send, stream=stream)</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>## Shortcuts for creating AsyncRequest with appropriate HTTP method</span></span>
<span class="line"><span>get = partial(AsyncRequest, &#39;GET&#39;)</span></span>
<span class="line"><span>options = partial(AsyncRequest, &#39;OPTIONS&#39;)</span></span>
<span class="line"><span>head = partial(AsyncRequest, &#39;HEAD&#39;)</span></span>
<span class="line"><span>post = partial(AsyncRequest, &#39;POST&#39;)</span></span>
<span class="line"><span>put = partial(AsyncRequest, &#39;PUT&#39;)</span></span>
<span class="line"><span>patch = partial(AsyncRequest, &#39;PATCH&#39;)</span></span>
<span class="line"><span>delete = partial(AsyncRequest, &#39;DELETE&#39;)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>## synonym</span></span>
<span class="line"><span>def request(method, url, **kwargs):</span></span>
<span class="line"><span>    return AsyncRequest(method, url, **kwargs)</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>def map(requests, stream=False, size=None, exception_handler=None):</span></span>
<span class="line"><span>    &quot;&quot;&quot;Concurrently converts a list of Requests to Responses.</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    :param requests: a collection of Request objects.</span></span>
<span class="line"><span>    :param stream: If True, the content will not be downloaded immediately.</span></span>
<span class="line"><span>    :param size: Specifies the number of requests to make at a time. If None, no throttling occurs.</span></span>
<span class="line"><span>    :param exception_handler: Callback function, called when exception occured. Params: Request, Exception</span></span>
<span class="line"><span>    &quot;&quot;&quot;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    requests = list(requests)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    pool = Pool(size) if size else None</span></span>
<span class="line"><span>    jobs = [send(r, pool, stream=stream) for r in requests]</span></span>
<span class="line"><span>    gevent.joinall(jobs)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    ret = []</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    for request in requests:</span></span>
<span class="line"><span>        if request.response:</span></span>
<span class="line"><span>            ret.append(request.response)</span></span>
<span class="line"><span>        elif exception_handler:</span></span>
<span class="line"><span>            exception_handler(request, request.exception)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    return ret</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>def imap(requests, stream=False, size=2, exception_handler=None):</span></span>
<span class="line"><span>    &quot;&quot;&quot;Concurrently converts a generator object of Requests to</span></span>
<span class="line"><span>    a generator of Responses.</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    :param requests: a generator of Request objects.</span></span>
<span class="line"><span>    :param stream: If True, the content will not be downloaded immediately.</span></span>
<span class="line"><span>    :param size: Specifies the number of requests to make at a time. default is 2</span></span>
<span class="line"><span>    :param exception_handler: Callback function, called when exception occured. Params: Request, Exception</span></span>
<span class="line"><span>    &quot;&quot;&quot;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    pool = Pool(size)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    def send(r):</span></span>
<span class="line"><span>        return r.send(stream=stream)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    for request in pool.imap_unordered(send, requests):</span></span>
<span class="line"><span>        if request.response:</span></span>
<span class="line"><span>            yield request.response</span></span>
<span class="line"><span>        elif exception_handler:</span></span>
<span class="line"><span>            exception_handler(request, request.exception)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    pool.join()</span></span></code></pre></div>`,41)]))}const g=n(t,[["render",l]]);export{h as __pageData,g as default};
