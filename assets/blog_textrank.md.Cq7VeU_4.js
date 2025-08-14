import{_ as a,c as s,o as p,ae as e}from"./chunks/framework.Cd-3tpCq.js";const t="/assets/pagerank-01.C16zPCHa.png",l="/assets/pagerank-02.CnlbxBQk.png",i="/assets/textrank-01.BMS0mmxT.png",c="/assets/textrank-02.CtmNMaQB.png",b=JSON.parse('{"title":"使用 TextRank 算法为文本生成关键字和摘要","description":"","frontmatter":{},"headers":[],"relativePath":"blog/textrank.md","filePath":"blog/textrank.md"}'),r={name:"blog/textrank.md"};function d(o,n,h,k,x,g){return p(),s("div",null,n[0]||(n[0]=[e('<h1 id="使用-textrank-算法为文本生成关键字和摘要" tabindex="-1">使用 TextRank 算法为文本生成关键字和摘要 <a class="header-anchor" href="#使用-textrank-算法为文本生成关键字和摘要" aria-label="Permalink to &quot;使用 TextRank 算法为文本生成关键字和摘要&quot;">​</a></h1><p>TextRank算法基于PageRank，用于为文本生成关键字和摘要。其论文是：</p><blockquote><p>Mihalcea R, Tarau P. TextRank: Bringing order into texts[C]. Association for Computational Linguistics, 2004.</p></blockquote><h2 id="先从pagerank讲起" tabindex="-1">先从PageRank讲起 <a class="header-anchor" href="#先从pagerank讲起" aria-label="Permalink to &quot;先从PageRank讲起&quot;">​</a></h2><p>PageRank最开始用来计算网页的重要性。整个www可以看作一张有向图图，节点是网页。如果网页A存在到网页B的链接，那么有一条从网页A指向网页B的有向边。</p><p>构造完图后，使用下面的公式：</p><p><img src="'+t+'" alt=""></p><p>[latex]S(V_{i})[/latex]是网页i的中重要性（PR值）。d是阻尼系数，一般设置为0.85。[latex]In(V_{i})[/latex]是存在指向网页i的链接的网页集合。[latex]Out(V_{j})[/latex]是网页j中的链接存在的链接指向的网页的集合。[latex]|Out(V_{j})|[/latex]是集合中元素的个数。</p><p>PageRank需要使用上面的公式多次迭代才能得到结果。初始时，可以设置每个网页的重要性为1。上面公式等号左边计算的结果是迭代后网页i的PR值，等号右边用到的PR值全是迭代前的。</p><p>举个例子：</p><p><img src="'+l+`" alt=""></p><p>上图表示了三张网页之间的链接关系，直觉上网页A最重要。可以得到下面的表：</p><table tabindex="0"><thead><tr><th>结束\\起始</th><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>A</td><td>0</td><td>1</td><td>1</td></tr><tr><td>B</td><td>0</td><td>0</td><td>0</td></tr><tr><td>C</td><td>0</td><td>0</td><td>0</td></tr></tbody></table><p>横栏代表其实的节点，纵栏代表结束的节点。若两个节点间有链接关系，对应的值为1。</p><p>根据公式，需要将每一竖栏归一化（每个元素/元素之和），归一化的结果是：</p><table tabindex="0"><thead><tr><th>结束\\起始</th><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>A</td><td>0</td><td>1</td><td>1</td></tr><tr><td>B</td><td>0</td><td>0</td><td>0</td></tr><tr><td>C</td><td>0</td><td>0</td><td>0</td></tr></tbody></table><p>上面的结果构成矩阵M。我们用matlab迭代100次看看最后每个网页的重要性：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>M = [0 1 1 </span></span>
<span class="line"><span>    0 0 0</span></span>
<span class="line"><span>    0 0 0];</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>PR = [1; 1 ; 1];</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>for iter = 1:100</span></span>
<span class="line"><span>    PR = 0.15 + 0.85*M*PR;</span></span>
<span class="line"><span>    disp(iter);</span></span>
<span class="line"><span>    disp(PR);</span></span>
<span class="line"><span>end</span></span></code></pre></div><p>运行结果（省略部分）：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>......</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    95</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    0.4050</span></span>
<span class="line"><span>    0.1500</span></span>
<span class="line"><span>    0.1500</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    96</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    0.4050</span></span>
<span class="line"><span>    0.1500</span></span>
<span class="line"><span>    0.1500</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    97</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    0.4050</span></span>
<span class="line"><span>    0.1500</span></span>
<span class="line"><span>    0.1500</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    98</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    0.4050</span></span>
<span class="line"><span>    0.1500</span></span>
<span class="line"><span>    0.1500</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    99</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    0.4050</span></span>
<span class="line"><span>    0.1500</span></span>
<span class="line"><span>    0.1500</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>   100</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    0.4050</span></span>
<span class="line"><span>    0.1500</span></span>
<span class="line"><span>    0.1500</span></span></code></pre></div><p>最终A的PR值为0.4050，B和C的PR值为0.1500。</p><p>如果把上面的有向边看作无向的（其实就是双向的），那么：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>M = [0 1 1 </span></span>
<span class="line"><span>    0.5 0 0</span></span>
<span class="line"><span>    0.5 0 0];</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>PR = [1; 1 ; 1];</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>for iter = 1:100</span></span>
<span class="line"><span>    PR = 0.15 + 0.85*M*PR;</span></span>
<span class="line"><span>    disp(iter);</span></span>
<span class="line"><span>    disp(PR);</span></span>
<span class="line"><span>end</span></span></code></pre></div><p>运行结果（省略部分）：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>.....</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    98</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    1.4595</span></span>
<span class="line"><span>    0.7703</span></span>
<span class="line"><span>    0.7703</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    99</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    1.4595</span></span>
<span class="line"><span>    0.7703</span></span>
<span class="line"><span>    0.7703</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>   100</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    1.4595</span></span>
<span class="line"><span>    0.7703</span></span>
<span class="line"><span>    0.7703</span></span></code></pre></div><p>依然能判断出A、B、C的重要性。</p><h2 id="使用textrank提取关键字" tabindex="-1">使用TextRank提取关键字 <a class="header-anchor" href="#使用textrank提取关键字" aria-label="Permalink to &quot;使用TextRank提取关键字&quot;">​</a></h2><p>将原文本拆分为句子，在每个句子中过滤掉停用词（可选），并只保留指定词性的单词（可选）。由此可以得到句子的集合和单词的集合。</p><p>每个单词作为pagerank中的一个节点。设定窗口大小为[latex]k[/latex]，假设一个句子依次由下面的单词组成：</p><p>[latex]w_{1}, w_{2}, w_{3}, w_{4}, w_{5}, ..., w_{n}[/latex]</p><p>[[latex]w_{1}, w_{2}, ..., w_{k}[/latex]]、[[latex]w_{2}, w_{3}, ...,w_{k+1}[/latex]]、[[latex]w_{3}, w_{4}, ...,w_{k+2}[/latex]]等都是一个窗口。在一个窗口中的任两个单词对应的节点之间存在一个无向无权的边。</p><p>基于上面构成图，可以计算出每个单词节点的重要性。最重要的若干单词可以作为关键词。</p><h2 id="使用textrank提取关键短语" tabindex="-1">使用TextRank提取关键短语 <a class="header-anchor" href="#使用textrank提取关键短语" aria-label="Permalink to &quot;使用TextRank提取关键短语&quot;">​</a></h2><p>参照“使用TextRank提取关键词”提取出若干关键词。若原文本中存在若干个关键词相邻的情况，那么这些关键词可以构成一个关键短语。</p><p>例如，在一篇介绍“支持向量机”的文章中，可以找到三个关键词支持、向量、机，通过关键短语提取，可以得到支持向量机。 使用TextRank提取摘要</p><p>将每个句子看成图中的一个节点，若两个句子之间有相似性，认为对应的两个节点之间有一个无向有权边，权值是相似度。</p><p>通过pagerank算法计算得到的重要性最高的若干句子可以当作摘要。</p><p>论文中使用下面的公式计算两个句子Si和Sj的相似度：</p><p><img src="`+i+'" alt=""></p><p>分子是在两个句子中都出现的单词的数量。|Si|是句子i的单词数。</p><p>由于是有权图，PageRank公式略做修改：</p><p><img src="'+c+`" alt=""></p><h2 id="实现textrank" tabindex="-1">实现TextRank <a class="header-anchor" href="#实现textrank" aria-label="Permalink to &quot;实现TextRank&quot;">​</a></h2><p>因为要用测试多种情况，所以自己实现了一个基于Python 2.7的TextRank针对中文文本的库TextRank4ZH。位于：</p><p><a href="https://github.com/letiantian/TextRank4ZH" target="_blank" rel="noreferrer">https://github.com/letiantian/TextRank4ZH</a></p><p>下面是一个例子：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span># -*- encoding:utf-8 -*-</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>import codecs</span></span>
<span class="line"><span>from textrank4zh import TextRank4Keyword, TextRank4Sentence</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>text = codecs.open(&#39;./text/01.txt&#39;, &#39;r&#39;, &#39;utf-8&#39;).read()</span></span>
<span class="line"><span>tr4w = TextRank4Keyword(stop_words_file=&#39;./stopword.data&#39;)  # 导入停止词</span></span>
<span class="line"><span> </span></span>
<span class="line"><span># 使用词性过滤，文本小写，窗口为2</span></span>
<span class="line"><span>tr4w.train(text=text, speech_tag_filter=True, lower=True, window=2)  </span></span>
<span class="line"><span> </span></span>
<span class="line"><span>print &#39;关键词：&#39;</span></span>
<span class="line"><span># 20个关键词且每个的长度最小为1</span></span>
<span class="line"><span>print &#39;/&#39;.join(tr4w.get_keywords(20, word_min_len=1))  </span></span>
<span class="line"><span> </span></span>
<span class="line"><span>print &#39;关键短语：&#39;</span></span>
<span class="line"><span># 20个关键词去构造短语，短语在原文本中出现次数最少为2</span></span>
<span class="line"><span>print &#39;/&#39;.join(tr4w.get_keyphrases(keywords_num=20, min_occur_num= 2))  </span></span>
<span class="line"><span>     </span></span>
<span class="line"><span>tr4s = TextRank4Sentence(stop_words_file=&#39;./stopword.data&#39;)</span></span>
<span class="line"><span> </span></span>
<span class="line"><span># 使用词性过滤，文本小写，使用words_all_filters生成句子之间的相似性</span></span>
<span class="line"><span>tr4s.train(text=text, speech_tag_filter=True, lower=True, source = &#39;all_filters&#39;)</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>print &#39;摘要：&#39;</span></span>
<span class="line"><span>print &#39;\\n&#39;.join(tr4s.get_key_sentences(num=3)) # 重要性最高的三个句子</span></span></code></pre></div><p>运行结果如下：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>关键词：</span></span>
<span class="line"><span>媒体/高圆圆/微/宾客/赵又廷/答谢/谢娜/现身/记者/新人/北京/博/展示/捧场/礼物/张杰/当晚/戴/酒店/外套</span></span>
<span class="line"><span>关键短语：</span></span>
<span class="line"><span>微博</span></span>
<span class="line"><span>摘要：</span></span>
<span class="line"><span>中新网北京12月1日电(记者 张曦) 30日晚，高圆圆和赵又廷在京举行答谢宴，诸多明星现身捧场，其中包括张杰(微博)、谢娜(微博)夫妇、何炅(微博)、蔡康永(微博)、徐克、张凯丽、黄轩(微博)等</span></span>
<span class="line"><span>高圆圆身穿粉色外套，看到大批记者在场露出娇羞神色，赵又廷则戴着鸭舌帽，十分淡定，两人快步走进电梯，未接受媒体采访</span></span>
<span class="line"><span>记者了解到，出席高圆圆、赵又廷答谢宴的宾客近百人，其中不少都是女方的高中同学</span></span></code></pre></div><p>另外， <a href="https://github.com/fxsjy/jieba" target="_blank" rel="noreferrer">jieba分词</a>提供的基于TextRank的关键词提取工具。 <a href="https://github.com/isnowfy/snownlp" target="_blank" rel="noreferrer">snownlp</a>也实现了关键词提取和摘要生成。</p><p><strong>下载：</strong></p><p><a href="https://github.com/letiantian/TextRank4ZH" target="_blank" rel="noreferrer">https://github.com/letiantian/TextRank4ZH</a></p>`,52)]))}const u=a(r,[["render",d]]);export{b as __pageData,u as default};
