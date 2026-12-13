#include "ImageScaler.h"

#include <iostream>
using namespace std;

cv::Vec3b bilinearInterpolate(const cv::Mat& src, float x, float y){
	cv::Vec3b result;
	
	int x_0 = floor(x);
	int y_0 = floor(y);
	//min()防止超出邊界
	int x_1 = min(x_0 + 1, src.cols - 1); 
	int y_1 = min(y_0 + 1, src.rows - 1);

	float a = x - x_0;
	float b = y - y_0;

    for (int c = 0; c < 3; c++) {
        result[c] = (1 - a) * (1 - b) * src.at<cv::Vec3b>(y_0, x_0)[c] 
				  + a * (1 - b) * src.at<cv::Vec3b>(y_0, x_1)[c] 
				  + (1 - a) * b * src.at<cv::Vec3b>(y_1, x_0)[c] 
				  + a * b * src.at<cv::Vec3b>(y_1, x_1)[c];
    }
    return result;
};

// Desc: resize an image to a new resolution.
cv::Mat ImageScaler::Resize(const cv::Mat &origImg, const int newWidth, const int newHeight)
{
	cv::Size newSize(newWidth, newHeight);
	cv::Mat editImg = cv::Mat(newSize, origImg.type());

	float scale_x = static_cast<float>(origImg.cols) / newWidth;
	float scale_y = static_cast<float>(origImg.rows) / newHeight;

	for(int h = 0; h < newHeight; h++){
		for(int w = 0; w < newWidth; w++){
			//對應pixel左上角(較差)，
			//float src_x = w * scale_x ;
			//float src_y = h * scale_y ;

			//對應pixel中心點(較好)，所以要先加0.5再減0.5才會對到中心點
			float src_x = (w + 0.5f) * scale_x - 0.5f;
			float src_y = (h + 0.5f) * scale_y - 0.5f;

			//min()防止超出邊界
			src_x = min(max(src_x, 0.0f), static_cast<float>(origImg.cols - 1));
			src_y = min(max(src_y, 0.0f), static_cast<float>(origImg.rows - 1));
			editImg.at<cv::Vec3b>(h, w) = bilinearInterpolate(origImg, src_x, src_y);
		}
	}
	
	return editImg;
}

