import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Newspaper, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function BusinessNews() {
  const { data: news, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["/api/business-news"],
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });

  const { data: strategyDigest } = useQuery({
    queryKey: ["/api/strategy-digest"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card className="border border-slate-200">
          <CardHeader>
            <CardTitle>Business News</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 bg-slate-200 rounded mb-2"></div>
                  <div className="h-3 bg-slate-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fallback news data if API is not configured
  const fallbackNews = [
    {
      id: '1',
      title: 'AI Adoption Accelerates in Small Business Sector',
      summary: 'New research shows that 73% of small businesses are now using AI tools to improve productivity and customer service...',
      source: 'TechCrunch',
      publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      url: '#'
    },
    {
      id: '2',
      title: 'Remote Work Productivity Tools See 40% Growth',
      summary: 'Market analysis reveals significant growth in remote work management platforms as businesses adapt to hybrid work models...',
      source: 'Forbes',
      publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
      url: '#'
    }
  ];

  const displayNews = news && news.length > 0 ? news.slice(0, 4) : fallbackNews;

  return (
    <div className="space-y-6">
      {/* Business News */}
      <Card className="border border-slate-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Newspaper className="w-5 h-5" />
              <CardTitle className="text-lg font-semibold text-slate-800">Business News</CardTitle>
            </div>
            <Button 
              size="sm" 
              variant="ghost" 
              onClick={() => refetch()}
              disabled={isRefetching}
            >
              <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {displayNews.map((article: any, index: number) => (
            <article key={article.id || index} className="border-b border-slate-100 pb-4 last:border-b-0">
              <h4 className="font-medium text-slate-800 mb-2 line-clamp-2 hover:text-blue-600 cursor-pointer">
                {article.url && article.url !== '#' ? (
                  <a href={article.url} target="_blank" rel="noopener noreferrer" className="flex items-center">
                    {article.title}
                    <ExternalLink className="w-3 h-3 ml-1" />
                  </a>
                ) : (
                  article.title
                )}
              </h4>
              <p className="text-sm text-slate-600 mb-2 line-clamp-3">
                {article.summary}
              </p>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{article.source}</span>
                <span>
                  {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}
                </span>
              </div>
            </article>
          ))}
          
          {displayNews.length === 0 && (
            <div className="text-center py-8 text-slate-500">
              <Newspaper className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p>No news available</p>
              <p className="text-sm">Check back later for business updates</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Weekly Strategy Digest */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-blue-900">Weekly Strategy Digest</CardTitle>
            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
              This Week
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-blue-800">
            {strategyDigest?.insights ? (
              strategyDigest.insights.map((insight: string, index: number) => (
                <div key={index} className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p>{insight}</p>
                </div>
              ))
            ) : (
              // Fallback insights
              [
                "Focus on customer retention strategies - 5x more cost-effective than acquisition",
                "Consider automating routine email responses to save 2+ hours daily", 
                "Q4 financial planning: Set aside 15% for tax obligations"
              ].map((insight, index) => (
                <div key={index} className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p>{insight}</p>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
