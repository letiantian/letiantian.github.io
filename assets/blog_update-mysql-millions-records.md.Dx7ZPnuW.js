import{_ as n,c as a,o as p,ae as i}from"./chunks/framework.Cd-3tpCq.js";const E=JSON.parse('{"title":"如何快速更新 MySQL 数据库中的百万条数据","description":"","frontmatter":{},"headers":[],"relativePath":"blog/update-mysql-millions-records.md","filePath":"blog/update-mysql-millions-records.md"}'),l={name:"blog/update-mysql-millions-records.md"};function e(t,s,h,k,c,r){return p(),a("div",null,s[0]||(s[0]=[i(`<h1 id="如何快速更新-mysql-数据库中的百万条数据" tabindex="-1">如何快速更新 MySQL 数据库中的百万条数据 <a class="header-anchor" href="#如何快速更新-mysql-数据库中的百万条数据" aria-label="Permalink to &quot;如何快速更新 MySQL 数据库中的百万条数据&quot;">​</a></h1><blockquote><p>2015-06</p></blockquote><p>环境：ubuntu 14.04，Mysql 5.6，python 2.7。</p><p>本文使用python的MySQLdb这个库，<a href="http://zetcode.com/db/mysqlpython/" target="_blank" rel="noreferrer">MySQL Python tutorial</a>这个教程很赞。</p><p>MySQLDBdb处理INSERT、UPDATE、DELETE时需要显式得commit()才能使更新有效，这也意味着commit之前的更新语句是放在一个事务中的。</p><blockquote><p>For databases that support transactions, the Python interface silently starts a transaction when the cursor is created. The commit() method commits the updates made using that cursor, and the rollback() method discards them. Each method starts a new transaction.</p></blockquote><p>对比如下：</p><table tabindex="0"><thead><tr><th>更新方式</th><th>总时间(ms)</th><th>rows</th><th>平均(ms)</th></tr></thead><tbody><tr><td>1</td><td>57831</td><td>1000</td><td>57.8</td></tr><tr><td>2</td><td>89695</td><td>10</td><td>896</td></tr><tr><td>3</td><td>92941</td><td>40×10000</td><td>0.23</td></tr><tr><td>4</td><td>47956</td><td>40×10000</td><td>0.119</td></tr><tr><td>5</td><td>28407</td><td>40×10000</td><td>0.071</td></tr><tr><td>6</td><td>3272</td><td>48×10000</td><td>0.008</td></tr></tbody></table><p>方式1是单线程，where使用了索引，一个更新对应一个commit。<br> 方式2是单线程，where没有使用索引，所有更新对应一个commit。<br> 方式3是单线程，where使用了索引，所有更新对应一个commit。<br> 方式4使用了2个进程来更新，where使用了索引，每个进程里的所有更新对应一个commit。<br> 方式5使用了4个进程来更新，where使用了索引，每个进程里的所有更新对应一个commit。<br> 方式6是在一个update语句里面更新所有的数据。</p><h2 id="建立表" tabindex="-1">建立表 <a class="header-anchor" href="#建立表" aria-label="Permalink to &quot;建立表&quot;">​</a></h2><div class="language-sql vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">sql</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">mysql</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">&gt;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> CREATE</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> TABLE</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> \`test\`</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">.</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">\`number\`</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">  \`id\`</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> INT</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> NOT NULL</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> COMMENT </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">  \`num\`</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> INT</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> NULL</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> COMMENT </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  PRIMARY KEY</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">\`id\`</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)  COMMENT </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">);</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">mysql</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> show </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">create</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> table</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> number</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> \\G</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">***************************</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">. </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">row</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> ***************************</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">       Table</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">number</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">Create</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> Table</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">CREATE</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> TABLE</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> \`number\`</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">  \`id\`</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> int</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">11</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">NOT NULL</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">  \`num\`</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> int</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">11</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">DEFAULT</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> NULL</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  PRIMARY KEY</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">\`id\`</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) ENGINE</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">InnoDB </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">DEFAULT</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> CHARSET</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">latin1</span></span>
<span class="line"><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> row</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> in</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> set</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">.</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">00</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> sec)</span></span></code></pre></div><h2 id="使用mysqldb插入数据-100-000条" tabindex="-1">使用mysqldb插入数据(100*000条) <a class="header-anchor" href="#使用mysqldb插入数据-100-000条" aria-label="Permalink to &quot;使用mysqldb插入数据(100*000条)&quot;">​</a></h2><div class="language-python vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">python</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">## coding: UTF-8</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">__author__ </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;letian&#39;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> MySQLdb</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> time</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">host</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;127.0.0.1&#39;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">user</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;root&#39;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">passwd</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;123456&#39;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">db</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;test&#39;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">port </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 3306</span></span>
<span class="line"></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">start_time </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> time.time()</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">conn </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> MySQLdb.connect(host, user, passwd, db, port)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">cur </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> conn.cursor()</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">for</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> x </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">in</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> xrange</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">100</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">*</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">10000</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">): </span><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;"># 0 到 999999</span></span>
<span class="line"><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">    print</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> x</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    sql </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &quot;INSERT INTO number VALUES(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">%s</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">,</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">%s</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">)&quot;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> %</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (x, x)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    cur.execute(sql)</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">conn.commit()</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">end_time </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> time.time()</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">print</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;用时：&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, end_time </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">-</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> start_time</span></span></code></pre></div><p>运行结果：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>...</span></span>
<span class="line"><span>999997</span></span>
<span class="line"><span>999998</span></span>
<span class="line"><span>999999</span></span>
<span class="line"><span>用时：219.332565069</span></span></code></pre></div><p>挺快。</p><p>看下数据：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>mysql&gt; select count(*) from number;</span></span>
<span class="line"><span>+----------+</span></span>
<span class="line"><span>| count(*) |</span></span>
<span class="line"><span>+----------+</span></span>
<span class="line"><span>|  1000000 |</span></span>
<span class="line"><span>+----------+</span></span>
<span class="line"><span>1 row in set (0.60 sec)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>mysql&gt; select * from number limit 3;</span></span>
<span class="line"><span>+----+------+</span></span>
<span class="line"><span>| id | num  |</span></span>
<span class="line"><span>+----+------+</span></span>
<span class="line"><span>|  0 |    0 |</span></span>
<span class="line"><span>|  1 |    1 |</span></span>
<span class="line"><span>|  2 |    2 |</span></span>
<span class="line"><span>+----+------+</span></span>
<span class="line"><span>3 rows in set (0.00 sec)</span></span></code></pre></div><h2 id="更新方式1-单线程-使用索引-多个commmit-更新1000条" tabindex="-1">更新方式1：单线程，使用索引，多个commmit，更新1000条 <a class="header-anchor" href="#更新方式1-单线程-使用索引-多个commmit-更新1000条" aria-label="Permalink to &quot;更新方式1：单线程，使用索引，多个commmit，更新1000条&quot;">​</a></h2><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>## coding: UTF-8</span></span>
<span class="line"><span>__author__ = &#39;letian&#39;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>import MySQLdb</span></span>
<span class="line"><span>import time</span></span>
<span class="line"><span></span></span>
<span class="line"><span>host=&#39;127.0.0.1&#39;</span></span>
<span class="line"><span>user=&#39;root&#39;</span></span>
<span class="line"><span>passwd=&#39;123456&#39;</span></span>
<span class="line"><span>db=&#39;test&#39;</span></span>
<span class="line"><span>port = 3306</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>start_time = time.time()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>conn = MySQLdb.connect(host, user, passwd, db, port)</span></span>
<span class="line"><span>cur = conn.cursor()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>for x in xrange(1000):</span></span>
<span class="line"><span>    print x</span></span>
<span class="line"><span>    sql = &quot;UPDATE number SET num=%s where id=%s&quot; % (x+1, x)</span></span>
<span class="line"><span>    cur.execute(sql)</span></span>
<span class="line"><span>    conn.commit()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>cur.close()</span></span>
<span class="line"><span>conn.close()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>end_time = time.time()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>print &#39;用时：&#39;, end_time - start_time</span></span></code></pre></div><p>输出：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>...</span></span>
<span class="line"><span>997</span></span>
<span class="line"><span>998</span></span>
<span class="line"><span>999</span></span>
<span class="line"><span>用时：57.8318688869</span></span></code></pre></div><p>1000条用时约60秒。</p><p>为什么慢？</p><p>先explain一下：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>mysql&gt; explain update number set num=3 where id=2 \\G</span></span>
<span class="line"><span>*************************** 1. row ***************************</span></span>
<span class="line"><span>           id: 1</span></span>
<span class="line"><span>  select_type: SIMPLE</span></span>
<span class="line"><span>        table: number</span></span>
<span class="line"><span>         type: range</span></span>
<span class="line"><span>possible_keys: PRIMARY</span></span>
<span class="line"><span>          key: PRIMARY</span></span>
<span class="line"><span>      key_len: 4</span></span>
<span class="line"><span>          ref: const</span></span>
<span class="line"><span>         rows: 1</span></span>
<span class="line"><span>        Extra: Using where</span></span>
<span class="line"><span>1 row in set (0.06 sec)</span></span></code></pre></div><p>sql语句没什么问题。</p><p>再看一下磁盘IO：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>letian $ iostat -d -k 1 100</span></span>
<span class="line"><span>Linux 3.13.0-37-generic (myhost)  06/22/2015  _x86_64_  (4 CPU)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>............</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              57.00         4.00       468.00          4        468</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              71.00        28.00       404.00         28        404</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              71.00        28.00       608.00         28        608</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              61.00         4.00       492.00          4        492</span></span>
<span class="line"><span></span></span>
<span class="line"><span>............</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              73.00         0.00       536.00          0        536</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              69.00         4.00       516.00          4        516</span></span>
<span class="line"><span></span></span>
<span class="line"><span>............</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              61.00         4.00       472.00          4        472</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              63.00         4.00       452.00          4        452</span></span>
<span class="line"><span></span></span>
<span class="line"><span>............</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              16.00         0.00      1804.00          0       1804</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda               3.00         0.00        16.00          0         16</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda               0.00         0.00         0.00          0          0</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda               2.00         0.00        12.00          0         12</span></span></code></pre></div><p><code>tps</code>代表每秒IO传输的次数，与下面的<code>更新方式4</code>对比一下，可以看出当前的更新方式IO较多。（为什么呢？移步<a href="http://stackoverflow.com/questions/14675147/why-does-transaction-commit-improve-performance-so-much-with-php-mysql-innodb" target="_blank" rel="noreferrer">Why does TRANSACTION / COMMIT improve performance so much with PHP/MySQL (InnoDB)?</a>）</p><h2 id="更新方式2-单线程-不使用索引-一个commit-更新100条" tabindex="-1">更新方式2，单线程，不使用索引，一个commit，更新100条 <a class="header-anchor" href="#更新方式2-单线程-不使用索引-一个commit-更新100条" aria-label="Permalink to &quot;更新方式2，单线程，不使用索引，一个commit，更新100条&quot;">​</a></h2><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>## coding: UTF-8</span></span>
<span class="line"><span>__author__ = &#39;letian&#39;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>import MySQLdb</span></span>
<span class="line"><span>import time</span></span>
<span class="line"><span></span></span>
<span class="line"><span>host=&#39;127.0.0.1&#39;</span></span>
<span class="line"><span>user=&#39;root&#39;</span></span>
<span class="line"><span>passwd=&#39;123456&#39;</span></span>
<span class="line"><span>db=&#39;test&#39;</span></span>
<span class="line"><span>port = 3306</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>start_time = time.time()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>conn = MySQLdb.connect(host, user, passwd, db, port)</span></span>
<span class="line"><span>cur = conn.cursor()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>for x in xrange(100):</span></span>
<span class="line"><span>    print x</span></span>
<span class="line"><span>    sql = &quot;UPDATE number SET num=%s where num=%s&quot; % (x*2, x)</span></span>
<span class="line"><span>    cur.execute(sql)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>conn.commit()</span></span>
<span class="line"><span>cur.close()</span></span>
<span class="line"><span>conn.close()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>end_time = time.time()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>print &#39;用时：&#39;, end_time - start_time</span></span></code></pre></div><p>输出：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>...</span></span>
<span class="line"><span>97</span></span>
<span class="line"><span>98</span></span>
<span class="line"><span>99</span></span>
<span class="line"><span>用时： 89.695207119</span></span></code></pre></div><p>为什么这么慢：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>mysql&gt; explain update number set num=4 where num=2 \\G</span></span>
<span class="line"><span>*************************** 1. row ***************************</span></span>
<span class="line"><span>           id: 1</span></span>
<span class="line"><span>  select_type: SIMPLE</span></span>
<span class="line"><span>        table: number</span></span>
<span class="line"><span>         type: index</span></span>
<span class="line"><span>possible_keys: NULL</span></span>
<span class="line"><span>          key: PRIMARY</span></span>
<span class="line"><span>      key_len: 4</span></span>
<span class="line"><span>          ref: NULL</span></span>
<span class="line"><span>         rows: 979800</span></span>
<span class="line"><span>        Extra: Using where</span></span>
<span class="line"><span>1 row in set (0.05 sec)</span></span></code></pre></div><p>可以看到，每次update几乎要扫全表（rows: 979800）。</p><h2 id="更新方式3-单线程-使用索引-一个commit-更新40×10000条" tabindex="-1">更新方式3：单线程，使用索引，一个commit，更新40×10000条 <a class="header-anchor" href="#更新方式3-单线程-使用索引-一个commit-更新40×10000条" aria-label="Permalink to &quot;更新方式3：单线程，使用索引，一个commit，更新40×10000条&quot;">​</a></h2><div class="language-python vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">python</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">## coding: UTF-8</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">__author__ </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;letian&#39;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> MySQLdb</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> time</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">host</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;127.0.0.1&#39;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">user</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;root&#39;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">passwd</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;123456&#39;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">db</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;test&#39;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">port </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 3306</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">start_time </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> time.time()</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">conn </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> MySQLdb.connect(host, user, passwd, db, port)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">cur </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> conn.cursor()</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">for</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> x </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">in</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> xrange</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">40</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">*</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">10000</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">): </span><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;"># 0 到 999999</span></span>
<span class="line"><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">    print</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> x</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    sql </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &quot;UPDATE number SET num=</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">%s</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> where id=</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">%s</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> %</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (x</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">+</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, x)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    cur.execute(sql)</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">conn.commit()</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">end_time </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> time.time()</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">print</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;用时：&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, end_time </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">-</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> start_time</span></span></code></pre></div><p>输出：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>...</span></span>
<span class="line"><span>399997</span></span>
<span class="line"><span>399998</span></span>
<span class="line"><span>399999</span></span>
<span class="line"><span>用时：92.9413559437</span></span></code></pre></div><p>查看磁盘IO：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>letian $ iostat -d -k 1 100</span></span>
<span class="line"><span>Linux 3.13.0-37-generic (myhost)  06/22/2015  _x86_64_  (4 CPU)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              20.88       288.50       283.18    2458129    2412772</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              18.00       116.00       328.00        116        328</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              17.00         8.00       548.00          8        548</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              11.00        12.00       396.00         12        396</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              10.00         4.00       488.00          4        488</span></span>
<span class="line"><span></span></span>
<span class="line"><span>............</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              10.00         4.00       460.00          4        460</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              10.00         4.00       448.00          4        448</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              10.00         4.00       464.00          4        464</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              10.00         4.00       456.00          4        456</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda               9.00         4.00       452.00          4        452</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda               9.00         0.00       140.00          0        140</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              15.00         4.00      2448.00          4       2448</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              43.00       144.00      2544.00        144       2544</span></span>
<span class="line"><span></span></span>
<span class="line"><span>............</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda               9.00         0.00       516.00          0        516</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              10.00         4.00       512.00          4        512</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              12.00         4.00       540.00          4        540</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              14.00         4.00      2288.00          4       2288</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              10.00         4.00       528.00          4        528</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda               6.00         0.00       184.00          0        184</span></span>
<span class="line"><span></span></span>
<span class="line"><span>............</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              14.00         0.00      3868.00          0       3868</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              15.00         0.00      2604.00          0       2604</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              15.00         0.00      1516.00          0       1516</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda               3.00         0.00        16.00          0         16</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda              12.00         0.00        68.00          0         68</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda               4.00         0.00        28.00          0         28</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda               0.00         0.00         0.00          0          0</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda               0.00         0.00         0.00          0          0</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Device:            tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn</span></span>
<span class="line"><span>sda               0.00         0.00         0.00          0          0</span></span></code></pre></div><h2 id="更新方式4-2个进程-一个进程里一个commit-共更新40-10000条" tabindex="-1">更新方式4：2个进程，一个进程里一个commit，共更新40*10000条 <a class="header-anchor" href="#更新方式4-2个进程-一个进程里一个commit-共更新40-10000条" aria-label="Permalink to &quot;更新方式4：2个进程，一个进程里一个commit，共更新40*10000条&quot;">​</a></h2><p>两个进程：</p><div class="language-python vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">python</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">## coding: UTF-8</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">__author__ </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;letian&#39;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> MySQLdb</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> time</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> multiprocessing</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">host</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;127.0.0.1&#39;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">user</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;root&#39;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">passwd</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;123456&#39;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">db</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;test&#39;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">port </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 3306</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">start_time </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> time.time()</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">def</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> update</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(int_iter):</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    conn </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> MySQLdb.connect(host, user, passwd, db, port)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    cur </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> conn.cursor()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    for</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> x </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">in</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> int_iter:</span></span>
<span class="line"><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">        print</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> x</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        sql </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &quot;UPDATE number SET num=</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">%s</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> where id=</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">%s</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> %</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (x</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">+</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">5</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, x)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        cur.execute(sql)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    conn.commit()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    cur.close()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    conn.close()</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">pool </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> multiprocessing.Pool(</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">processes</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 2</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">pool.apply_async(update, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">xrange</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">20</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">*</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">10000</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">), ))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">pool.apply_async(update, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">xrange</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">20</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">*</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">10000</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">40</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">*</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">10000</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">), ))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">pool.close()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">pool.join()</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">end_time </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> time.time()</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">print</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;用时：&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, end_time </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">-</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> start_time</span></span></code></pre></div><p>输出：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>...</span></span>
<span class="line"><span>199998</span></span>
<span class="line"><span>199999</span></span>
<span class="line"><span>用时： 47.9561839104</span></span></code></pre></div><p>看下数据：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>mysql&gt; select * from number where id=1;</span></span>
<span class="line"><span>+----+------+</span></span>
<span class="line"><span>| id | num  |</span></span>
<span class="line"><span>+----+------+</span></span>
<span class="line"><span>|  1 |    6 |</span></span>
<span class="line"><span>+----+------+</span></span>
<span class="line"><span>1 row in set (0.00 sec)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>mysql&gt; select * from number where id=399999;</span></span>
<span class="line"><span>+--------+--------+</span></span>
<span class="line"><span>| id     | num    |</span></span>
<span class="line"><span>+--------+--------+</span></span>
<span class="line"><span>| 399999 | 400004 |</span></span>
<span class="line"><span>+--------+--------+</span></span>
<span class="line"><span>1 row in set (0.00 sec)</span></span></code></pre></div><h2 id="更新方式5-4个进程-一个进程里一个commit-共更新40-10000条" tabindex="-1">更新方式5：4个进程，一个进程里一个commit，共更新40*10000条 <a class="header-anchor" href="#更新方式5-4个进程-一个进程里一个commit-共更新40-10000条" aria-label="Permalink to &quot;更新方式5：4个进程，一个进程里一个commit，共更新40*10000条&quot;">​</a></h2><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>## coding: UTF-8</span></span>
<span class="line"><span>__author__ = &#39;letian&#39;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>import MySQLdb</span></span>
<span class="line"><span>import time</span></span>
<span class="line"><span>import multiprocessing</span></span>
<span class="line"><span></span></span>
<span class="line"><span>host=&#39;127.0.0.1&#39;</span></span>
<span class="line"><span>user=&#39;root&#39;</span></span>
<span class="line"><span>passwd=&#39;123456&#39;</span></span>
<span class="line"><span>db=&#39;test&#39;</span></span>
<span class="line"><span>port = 3306</span></span>
<span class="line"><span></span></span>
<span class="line"><span>start_time = time.time()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>def update(int_iter):</span></span>
<span class="line"><span>    conn = MySQLdb.connect(host, user, passwd, db, port)</span></span>
<span class="line"><span>    cur = conn.cursor()</span></span>
<span class="line"><span>    for x in int_iter:</span></span>
<span class="line"><span>        print x</span></span>
<span class="line"><span>        sql = &quot;UPDATE number SET num=%s where id=%s&quot; % (x+10, x)</span></span>
<span class="line"><span>        cur.execute(sql)</span></span>
<span class="line"><span>    conn.commit()</span></span>
<span class="line"><span>    cur.close()</span></span>
<span class="line"><span>    conn.close()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>pool = multiprocessing.Pool(processes = 4)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>pool.apply_async(update, (xrange(10*10000), ))</span></span>
<span class="line"><span>pool.apply_async(update, (xrange(10*10000, 20*10000), ))</span></span>
<span class="line"><span>pool.apply_async(update, (xrange(20*10000, 30*10000), ))</span></span>
<span class="line"><span>pool.apply_async(update, (xrange(30*10000, 40*10000), ))</span></span>
<span class="line"><span></span></span>
<span class="line"><span>pool.close()</span></span>
<span class="line"><span>pool.join()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>end_time = time.time()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>print &#39;用时：&#39;, end_time - start_time</span></span></code></pre></div><p>运行结果：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>299996</span></span>
<span class="line"><span>299997</span></span>
<span class="line"><span>299998</span></span>
<span class="line"><span>299999</span></span>
<span class="line"><span>用时： 28.4070010185</span></span></code></pre></div><p>查看更新效果：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>mysql&gt; select * from number where id=1;</span></span>
<span class="line"><span>+----+------+</span></span>
<span class="line"><span>| id | num  |</span></span>
<span class="line"><span>+----+------+</span></span>
<span class="line"><span>|  1 |   11 |</span></span>
<span class="line"><span>+----+------+</span></span>
<span class="line"><span>1 row in set (0.00 sec)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>mysql&gt; select * from number where id=399999;</span></span>
<span class="line"><span>+--------+--------+</span></span>
<span class="line"><span>| id     | num    |</span></span>
<span class="line"><span>+--------+--------+</span></span>
<span class="line"><span>| 399999 | 400009 |</span></span>
<span class="line"><span>+--------+--------+</span></span>
<span class="line"><span>1 row in set (0.00 sec)</span></span></code></pre></div><h2 id="更新方式6-一次更新多行-更新40-10000条" tabindex="-1">更新方式6：一次更新多行，更新40*10000条 <a class="header-anchor" href="#更新方式6-一次更新多行-更新40-10000条" aria-label="Permalink to &quot;更新方式6：一次更新多行，更新40*10000条&quot;">​</a></h2><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>## coding: UTF-8</span></span>
<span class="line"><span>__author__ = &#39;letian&#39;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>import MySQLdb</span></span>
<span class="line"><span>import time</span></span>
<span class="line"><span></span></span>
<span class="line"><span>host=&#39;127.0.0.1&#39;</span></span>
<span class="line"><span>user=&#39;root&#39;</span></span>
<span class="line"><span>passwd=&#39;123456&#39;</span></span>
<span class="line"><span>db=&#39;test&#39;</span></span>
<span class="line"><span>port = 3306</span></span>
<span class="line"><span></span></span>
<span class="line"><span>start_time = time.time()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>conn = MySQLdb.connect(host, user, passwd, db, port)</span></span>
<span class="line"><span>cur = conn.cursor()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>sql = &quot;UPDATE number SET num=id+100 where id&lt;%s&quot; % (40*10000, )</span></span>
<span class="line"><span>cur.execute(sql)</span></span>
<span class="line"><span>conn.commit()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>cur.close()</span></span>
<span class="line"><span>conn.close()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>end_time = time.time()</span></span>
<span class="line"><span></span></span>
<span class="line"><span>print &#39;用时：&#39;, end_time - start_time</span></span></code></pre></div><p>输出：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>用时： 3.27281808853</span></span></code></pre></div><p>查看更新效果：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>mysql&gt; select * from number where id=1;</span></span>
<span class="line"><span>+----+------+</span></span>
<span class="line"><span>| id | num  |</span></span>
<span class="line"><span>+----+------+</span></span>
<span class="line"><span>|  1 |  101 |</span></span>
<span class="line"><span>+----+------+</span></span>
<span class="line"><span>1 row in set (0.00 sec)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>mysql&gt; select * from number where id=399999;</span></span>
<span class="line"><span>+--------+--------+</span></span>
<span class="line"><span>| id     | num    |</span></span>
<span class="line"><span>+--------+--------+</span></span>
<span class="line"><span>| 399999 | 400099 |</span></span>
<span class="line"><span>+--------+--------+</span></span>
<span class="line"><span>1 row in set (0.00 sec)</span></span></code></pre></div><p>分析使用的sql语句：</p><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>mysql&gt; explain UPDATE number SET num=id+100 where id&lt;400000 \\G</span></span>
<span class="line"><span>*************************** 1. row ***************************</span></span>
<span class="line"><span>           id: 1</span></span>
<span class="line"><span>  select_type: SIMPLE</span></span>
<span class="line"><span>        table: number</span></span>
<span class="line"><span>         type: range</span></span>
<span class="line"><span>possible_keys: PRIMARY</span></span>
<span class="line"><span>          key: PRIMARY</span></span>
<span class="line"><span>      key_len: 4</span></span>
<span class="line"><span>          ref: const</span></span>
<span class="line"><span>         rows: 489900</span></span>
<span class="line"><span>        Extra: Using where</span></span>
<span class="line"><span>1 row in set (0.00 sec)</span></span></code></pre></div><p>这种方式非常快，灵活性不够。</p><p>如果遇到这样一个场景：将id为0、1、2的num置为2,其他全部置为4，可以先全部置为4,然后在更新id为0、1、2的记录，这样速度会很快。</p>`,66)]))}const o=n(l,[["render",e]]);export{E as __pageData,o as default};
