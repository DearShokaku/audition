export const presetQuestions = {
  categories: [
    {
      id: 'architecture',
      name: '计算机体系结构',
      questions: [
        {
          id: 'arch-1',
          title: '什么是冯·诺依曼体系结构？它的主要特点是什么？',
          description: '请详细说明冯·诺依曼体系结构的核心组成部分和工作原理。',
          difficulty: '基础',
          estimatedTime: 300
        },
        {
          id: 'arch-2',
          title: '解释CPU的指令流水线技术，以及可能遇到的冒险问题。',
          description: '包括结构冒险、数据冒险和控制冒险的解决方案。',
          difficulty: '进阶',
          estimatedTime: 420
        },
        {
          id: 'arch-3',
          title: '什么是缓存一致性问题？如何解决？',
          description: '请描述MESI协议等缓存一致性协议的工作原理。',
          difficulty: '进阶',
          estimatedTime: 360
        },
        {
          id: 'arch-4',
          title: '比较RISC和CISC指令集架构的区别。',
          description: '从指令长度、寻址方式、实现复杂度等方面进行比较。',
          difficulty: '基础',
          estimatedTime: 300
        },
        {
          id: 'arch-5',
          title: '什么是超标量处理器和超线程技术？',
          description: '解释这两种技术如何提升CPU性能。',
          difficulty: '进阶',
          estimatedTime: 360
        }
      ]
    },
    {
      id: 'datastructure',
      name: '数据结构',
      questions: [
        {
          id: 'ds-1',
          title: '数组和链表的区别是什么？分别适用于什么场景？',
          description: '从访问方式、插入删除效率、内存分配等方面进行比较。',
          difficulty: '基础',
          estimatedTime: 300
        },
        {
          id: 'ds-2',
          title: '什么是平衡二叉树？AVL树和红黑树有什么区别？',
          description: '解释平衡因子、旋转操作以及两种树的应用场景。',
          difficulty: '进阶',
          estimatedTime: 420
        },
        {
          id: 'ds-3',
          title: '实现一个栈和队列，并比较它们的特点。',
          description: '可以用数组或链表实现，说明时间复杂度。',
          difficulty: '基础',
          estimatedTime: 360
        },
        {
          id: 'ds-4',
          title: '什么是哈希表？解决哈希冲突的方法有哪些？',
          description: '包括链地址法、开放寻址法（线性探测、二次探测、双重哈希）。',
          difficulty: '基础',
          estimatedTime: 300
        },
        {
          id: 'ds-5',
          title: '图的遍历算法：深度优先搜索(DFS)和广度优先搜索(BFS)',
          description: '描述算法思想、实现方式和应用场景。',
          difficulty: '进阶',
          estimatedTime: 360
        },
        {
          id: 'ds-6',
          title: '什么是动态规划？与贪心算法有什么区别？',
          description: '说明最优子结构、重叠子问题等概念，举例说明。',
          difficulty: '进阶',
          estimatedTime: 420
        }
      ]
    },
    {
      id: 'algorithm',
      name: '算法',
      questions: [
        {
          id: 'algo-1',
          title: '常见的排序算法有哪些？比较它们的时间复杂度和适用场景。',
          description: '包括冒泡排序、选择排序、插入排序、快速排序、归并排序、堆排序等。',
          difficulty: '基础',
          estimatedTime: 420
        },
        {
          id: 'algo-2',
          title: '快速排序的实现原理是什么？最好和最坏情况是什么？',
          description: '解释分治思想、分区过程以及如何优化。',
          difficulty: '进阶',
          estimatedTime: 360
        },
        {
          id: 'algo-3',
          title: '二分查找算法的实现和边界条件处理。',
          description: '说明二分查找的前提条件、递归和迭代实现。',
          difficulty: '基础',
          estimatedTime: 300
        },
        {
          id: 'algo-4',
          title: '什么是时间复杂度和空间复杂度？如何分析？',
          description: '解释大O表示法，举例分析常见算法的复杂度。',
          difficulty: '基础',
          estimatedTime: 300
        },
        {
          id: 'algo-5',
          title: '最短路径算法：Dijkstra和Floyd-Warshall的区别',
          description: '说明算法思想、适用场景和时间复杂度。',
          difficulty: '进阶',
          estimatedTime: 360
        }
      ]
    },
    {
      id: 'os',
      name: '操作系统',
      questions: [
        {
          id: 'os-1',
          title: '进程和线程的区别是什么？',
          description: '从资源分配、上下文切换、并发程度等方面比较。',
          difficulty: '基础',
          estimatedTime: 300
        },
        {
          id: 'os-2',
          title: '什么是进程调度算法？常见的有哪些？',
          description: '包括FCFS、SJF、优先级调度、时间片轮转、多级反馈队列等。',
          difficulty: '基础',
          estimatedTime: 360
        },
        {
          id: 'os-3',
          title: '死锁的四个必要条件是什么？如何预防和避免死锁？',
          description: '包括银行家算法、资源有序分配等方法。',
          difficulty: '进阶',
          estimatedTime: 420
        },
        {
          id: 'os-4',
          title: '虚拟内存的实现原理是什么？',
          description: '解释页面置换算法（FIFO、LRU、Clock等）。',
          difficulty: '进阶',
          estimatedTime: 360
        },
        {
          id: 'os-5',
          title: '什么是中断？中断和异常有什么区别？',
          description: '描述中断处理流程，包括硬中断和软中断。',
          difficulty: '进阶',
          estimatedTime: 360
        },
        {
          id: 'os-6',
          title: '进程间通信(IPC)的方式有哪些？',
          description: '包括管道、消息队列、共享内存、信号量、Socket等。',
          difficulty: '进阶',
          estimatedTime: 360
        }
      ]
    },
    {
      id: 'network',
      name: '计算机网络',
      questions: [
        {
          id: 'net-1',
          title: 'OSI七层模型和TCP/IP四层模型的区别是什么？',
          description: '说明各层的功能和主要协议。',
          difficulty: '基础',
          estimatedTime: 300
        },
        {
          id: 'net-2',
          title: 'TCP三次握手和四次挥手的过程是什么？',
          description: '解释为什么需要三次握手和四次挥手。',
          difficulty: '基础',
          estimatedTime: 360
        },
        {
          id: 'net-3',
          title: 'TCP和UDP的区别是什么？分别适用于什么场景？',
          description: '从可靠性、连接性、头部开销、速度等方面比较。',
          difficulty: '基础',
          estimatedTime: 300
        },
        {
          id: 'net-4',
          title: '什么是HTTP和HTTPS？它们的区别是什么？',
          description: '解释HTTPS的加密过程（SSL/TLS握手）。',
          difficulty: '进阶',
          estimatedTime: 420
        },
        {
          id: 'net-5',
          title: 'DNS的工作原理是什么？递归查询和迭代查询的区别？',
          description: '描述域名解析的完整过程。',
          difficulty: '进阶',
          estimatedTime: 360
        },
        {
          id: 'net-6',
          title: '什么是TCP流量控制和拥塞控制？',
          description: '包括滑动窗口、慢启动、拥塞避免、快速重传、快速恢复等。',
          difficulty: '进阶',
          estimatedTime: 420
        }
      ]
    },
    {
      id: 'database',
      name: '数据库',
      questions: [
        {
          id: 'db-1',
          title: '什么是事务？ACID特性是什么？',
          description: '解释原子性、一致性、隔离性、持久性。',
          difficulty: '基础',
          estimatedTime: 300
        },
        {
          id: 'db-2',
          title: '数据库的隔离级别有哪些？分别解决什么问题？',
          description: '包括读未提交、读已提交、可重复读、串行化，以及脏读、不可重复读、幻读。',
          difficulty: '进阶',
          estimatedTime: 360
        },
        {
          id: 'db-3',
          title: '什么是索引？MySQL的索引类型有哪些？',
          description: '包括B+树索引、哈希索引、全文索引等，以及聚集索引和非聚集索引。',
          difficulty: '进阶',
          estimatedTime: 360
        },
        {
          id: 'db-4',
          title: 'SQL语句的优化方法有哪些？',
          description: '包括索引优化、避免全表扫描、EXPLAIN分析等。',
          difficulty: '进阶',
          estimatedTime: 360
        },
        {
          id: 'db-5',
          title: '什么是乐观锁和悲观锁？',
          description: '解释两种锁的实现方式和适用场景。',
          difficulty: '进阶',
          estimatedTime: 300
        },
        {
          id: 'db-6',
          title: '什么是分库分表？为什么需要分库分表？',
          description: '包括垂直拆分和水平拆分，以及常见的分片策略。',
          difficulty: '进阶',
          estimatedTime: 360
        }
      ]
    }
  ]
};

export default presetQuestions;
