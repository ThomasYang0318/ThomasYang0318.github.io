#include <iostream>
#include "opencv2/opencv.hpp"
#include "opencv2/highgui/highgui.hpp"

#define CVUI_IMPLEMENTATION
#include "cvui.h"

#include "GUI.h"
#include "ImageColorAdjuster.h"
#include "ImageScaler.h"
#include "ImageFilter.h"

using namespace std;

// GUI Function prototypes.
void CreateUI();
void DrawBackgroundUI();

// Event Function prototypes.
void OnLoadImage  (cv::Mat& origImg, cv::Mat& editImg, int& curWidth, int& curHeight);
void OnResetImage (cv::Mat& origImg, cv::Mat& editImg, int& curWidth, int& curHeight);
void OnImageResize(cv::Mat& origImg, cv::Mat& editImg, int& curWidth, int& curHeight, const int prevWidth, const int prevHeight);
void OnPixelProcessing(cv::Mat& origImg, cv::Mat& editImg);
void OnImageFiltering (cv::Mat& origImg, cv::Mat& editImg, float& sigmaS, float& sigmaR);

// Global variables 
cv::Mat windowFrame;
cv::Mat imgBackground;
cv::Mat toolbar;
cv::Mat loadArea, resizeArea, pixelProcessArea, filterArea;
bool fixRatio = true;	 // Flag to keep the aspect ratio when resizing.
cv::Mat editImgOrigSize; // To handle scaling from small to large image.
int contrast = 0;


int main()
{
	// Create UI components and resources.
	CreateUI();

	// Init cvui and tell it to create a OpenCV window, i.e. cv::namedWindow(WINDOW_NAME).
    cvui::init(WINDOW_NAME);

	// The original (loaded image) and edited image (got scaled or filtered).
	// Please note the origImg might be scaled due to the UI's limitaion.
	cv::Mat origImg;
	cv::Mat editImg;
	
	// The current resolution (altered due to resizing). 
	int curWidth, curHeight;
	curWidth = curHeight = 0;
	
	// Default parameters for filtering.
	float sigmaS = 3.0f;
	float sigmaR = 15.0f;

	// Infinite loop for image editing.
    while (true)
	{
		// Record previous resolution (for recognizing if the width/height of the image has been changed). 
		int prevWidth  = curWidth;
		int prevHeight = curHeight; 
		
		// Render background to the frame
		DrawBackgroundUI();

		// Image loading.
		OnLoadImage(origImg, editImg, curWidth, curHeight);

		// Image loading.
		OnResetImage(origImg, editImg, curWidth, curHeight);

		// Image resizing.
		OnImageResize(origImg, editImg, curWidth, curHeight, prevWidth, prevHeight);
		
		// Image color contrast adjustment.
		OnPixelProcessing(origImg, editImg);

		// Image filtering.
		OnImageFiltering(origImg, editImg, sigmaS, sigmaR);
		
		// This function must be called *AFTER* all UI components. It does
		// all the behind the scenes magic to handle mouse clicks, etc.
		cvui::update();

		// Update cvui stuff and show everything on the screen
		cvui::imshow(WINDOW_NAME, windowFrame);
		cv::moveWindow(WINDOW_NAME, 10, 10);

		// Check whether the user exits the program.
		if (cv::waitKey(20) == ESC_KEY)
			break;
	}
	
    return 0;
}


// Desc: Create background UI components.
void CreateUI()
{
	windowFrame = cv::Mat(cv::Size(WINDOW_WIDTH, WINDOW_HEIGHT), CV_8UC3);
	imgBackground = GUIUtility::GenerateImageBackground(cv::Size(MAX_IMAGE_WIDTH, MAX_IMAGE_HEIGHT));
	toolbar = GUIUtility::GenerateToolbarBackground(cv::Size(TOOLBAR_WIDTH, TOOLBAR_HEIGHT));
	loadArea = GUIUtility::GenerateToolbarArea(cv::Size(LOAD_AREA_SIZE_WIDTH, LOAD_AREA_SIZE_HEIGHT));
	resizeArea = GUIUtility::GenerateToolbarArea(cv::Size(RESIZE_AREA_SIZE_WIDTH, RESIZE_AREA_SIZE_HEIGHT));
	pixelProcessArea = GUIUtility::GenerateToolbarArea(cv::Size(PIXEL_PROCESS_AREA_SIZE_WIDTH, PIXEL_PROCESS_AREA_SIZE_HEIGHT));
	filterArea = GUIUtility::GenerateToolbarArea(cv::Size(FILTER_AREA_SIZE_WIDTH, FILTER_AREA_SIZE_HEIGHT));
}


// Desc: Draw background UI components.
void DrawBackgroundUI()
{
	cvui::image(windowFrame, 0, 0, imgBackground);
	cvui::image(windowFrame, TOOLBAR_POS_X, TOOLBAR_POS_Y, toolbar);
	cvui::image(windowFrame, LOAD_AREA_POS_X, LOAD_AREA_POS_Y, loadArea);
	cvui::image(windowFrame, RESIZE_AREA_POS_X, RESIZE_AREA_POS_Y, resizeArea);
	cvui::image(windowFrame, PIXEL_PROCESS_AREA_POS_X, PIXEL_PROCESS_AREA_POS_Y, pixelProcessArea);
	cvui::image(windowFrame, FILTER_AREA_POS_X, FILTER_AREA_POS_Y, filterArea);
}


// Desc: Handle image loading.
void OnLoadImage(cv::Mat& origImg, cv::Mat& editImg, int& curWidth, int& curHeight)
{
	// If the load image button is pressed, try to load an image with the path selected in a dialog.
	if (cvui::button(windowFrame, LOAD_BUTTON_POS_X, LOAD_BUTTON_POS_Y, BUTTON_SIZE_WIDTH, BUTTON_SIZE_HEIGHT, "Load Image"))
	{
		string filename = GUIUtility::GetOpenImageFilePath();
		if (filename != "")
		{
			origImg = cv::imread(filename, cv::IMREAD_COLOR);
			int w = origImg.cols;
			int h = origImg.rows;
			// Resize the image if the image size is not in the range.
			if (w >= h)
			{
				if (w > MAX_IMAGE_WIDTH)
				{
					float ratio = (float)w / (float)h;
					w = MAX_IMAGE_WIDTH;
					h = (int)round(w / ratio);
				}
				if (h < MIN_IMAGE_HEIGHT) {
					float ratio = (float)w / (float)h;
					h = MIN_IMAGE_HEIGHT;
					w = (int)round(ratio * h);
				}
			}
			else {
				if (h > MAX_IMAGE_HEIGHT)
				{
					float ratio = (float)w / (float)h;
					h = MAX_IMAGE_HEIGHT;
					w = (int)round(ratio * h);
				}
				if (w < MIN_IMAGE_WIDTH)
				{
					float ratio = (float)w / (float)h;
					w = MIN_IMAGE_WIDTH;
					h = (int)round(w / ratio);
				}
			}
			// Use OpenCV's built-in function to resize.
			cv::resize(origImg, origImg, cv::Size(w, h));
			// Making copy to editImg.
			editImg = origImg.clone();
			editImgOrigSize = origImg.clone();
			curWidth  = w;
			curHeight = h;
		}
	}
}


// Desc: Handle image reset.
void OnResetImage(cv::Mat& origImg, cv::Mat& editImg, int &curWidth, int& curHeight)
{
	if (!origImg.empty())
	{
		// If the reset image button is pressed, reset it to its original color and size.
		if (cvui::button(windowFrame, RESET_BUTTON_POS_X, RESET_BUTTON_POS_Y, BUTTON_SIZE_WIDTH, BUTTON_SIZE_HEIGHT, "Reset Image"))
		{
			editImg.release();
			curWidth = origImg.cols;
			curHeight = origImg.rows;
			editImg = origImg.clone();
			editImgOrigSize = origImg.clone();
			contrast = 0;
		}
	}
}


// Desc: Handle image resizing.
void OnImageResize(cv::Mat& origImg, cv::Mat& editImg, int &curWidth, int& curHeight, const int prevWidth, const int prevHeight)
{
	// If input image has not been loaded, do nothing.
	if (!origImg.empty())
	{
		// Adjust resolution.
		cvui::text(windowFrame, RESIZE_TEXT_POS_X, RESIZE_TEXT_POS_Y, RESIZE_TEXT);
		cvui::text(windowFrame, RESIZE_WIDTH_TEXT_POS_X, RESIZE_WIDTH_TEXT_POS_Y, RESIZE_WIDTH_TEXT);
		cvui::trackbar(windowFrame, RESIZE_WIDTH_TRACKBAR_POS_X, RESIZE_WIDTH_TRACKBAR_POS_Y, RESIZE_TRACKBER_SIZE, &curWidth, MIN_IMAGE_WIDTH, MAX_IMAGE_WIDTH);
		cvui::text(windowFrame, RESIZE_HEIGHT_TEXT_POS_X, RESIZE_HEIGHT_TEXT_POS_Y, RESIZE_HEIGHT_TEXT);
		cvui::trackbar(windowFrame, RESIZE_HEIGHT_TRACKBAR_POS_X, RESIZE_HEIGHT_TRACKBAR_POS_Y, RESIZE_TRACKBER_SIZE, &curHeight, MIN_IMAGE_HEIGHT, MAX_IMAGE_HEIGHT);
		cvui::checkbox(windowFrame, RESIZE_FIXEDRATIO_CHECKBOX_POS_X, RESIZE_FIXEDRATIO_CHECKBOX_POS_Y, RESIZE_FIXEDRATIO_CHECKBOX_TEXT, &fixRatio);
		if (fixRatio)
		{
			// If image's aspect ratio needs to be kept. 
			float ratio = (float)origImg.cols / (float)origImg.rows;
			if (prevWidth != curWidth)
			{
				// Image width has been adjusted, update image height.
				curHeight = (int)round(curWidth / ratio);
				// Need to make sure the new height is valid.
				if (curHeight > MAX_IMAGE_HEIGHT)
				{
					curHeight = MAX_IMAGE_HEIGHT;
					curWidth = (int)round(ratio * curHeight);
				}
				else if (curHeight < MIN_IMAGE_HEIGHT)
				{
					curHeight = MIN_IMAGE_HEIGHT;
					curWidth = (int)round(ratio * curHeight);
				}
			}
			if (prevHeight != curHeight)
			{
				// Image height has been adjusted, update image width.
				curWidth = (int)round(ratio * curHeight);
				// Need to make sure the new width is valid.
				if (curWidth > MAX_IMAGE_WIDTH)
				{
					curWidth  = MAX_IMAGE_WIDTH;
				 	curHeight = (int)round(curWidth / ratio);
				}
				else if (curWidth < MIN_IMAGE_WIDTH)
				{
					curWidth  = MIN_IMAGE_WIDTH;
				 	curHeight = (int)round(curWidth / ratio);
				}
			}
		}

		// Scale the image to the new target resolution.
		if (prevWidth != curWidth || prevHeight != curHeight)
			editImg = ImageScaler::Resize(editImgOrigSize, curWidth, curHeight);

		// Show the edited image at the center of image canvas.
		int startX = MAX_IMAGE_WIDTH  / 2 - curWidth / 2;
		int startY = MAX_IMAGE_HEIGHT / 2 - curHeight / 2;
		cvui::image(windowFrame, startX, startY, editImg);
	}
}


// Desc: Handle image luminance remapping.
void OnPixelProcessing(cv::Mat& origImg, cv::Mat& editImg)
{
	if (!editImg.empty())
	{
		cvui::text(windowFrame, PIXEL_PROCESS_TEXT_POS_X, PIXEL_PROCESS_TEXT_POS_Y, PIXEL_PROCESS_TEXT);
		
		// If the increase contrast button is pressed, increase its contrast with a given formula.
		if (cvui::button(windowFrame, INC_CONTRAST_BUTTON_POS_X, INC_CONTRAST_BUTTON_POS_Y, BUTTON_SIZE_WIDTH, BUTTON_SIZE_HEIGHT, "Contrast++"))
		{
			// contrast should locate within [-255, 255].
			contrast = min(255, contrast + 5);
			editImg = ImageColorAdjuster::AdjustContrast(editImg, contrast);
			editImgOrigSize = ImageColorAdjuster::AdjustContrast(editImgOrigSize, contrast);
		}

		// If the decrease contrast button is pressed, decrease its contrast with a given formula.
		if (cvui::button(windowFrame, DEC_CONTRAST_BUTTON_POS_X, DEC_CONTRAST_BUTTON_POS_Y, BUTTON_SIZE_WIDTH, BUTTON_SIZE_HEIGHT, "Contrast--"))
		{
			// contrast should locate within [-255, 255].
			contrast = max(-255, contrast - 5);
			editImg = ImageColorAdjuster::AdjustContrast(editImg, contrast);
			editImgOrigSize = ImageColorAdjuster::AdjustContrast(editImgOrigSize, contrast);
		}

		// If the gray-scale image button is pressed, transform the image into a gray-scale one.
		if (cvui::button(windowFrame, GRAY_SCALE_BUTTON_POS_X, GRAY_SCALE_BUTTON_POS_Y, BUTTON_SIZE_WIDTH, BUTTON_SIZE_HEIGHT, "Grayscale"))
		{
			editImg = ImageColorAdjuster::GrayScale(editImg);
			editImgOrigSize = ImageColorAdjuster::GrayScale(editImgOrigSize);
		}

		// If the invert image button is pressed, perform image pixel color inversion.
		if (cvui::button(windowFrame, INVERT_BUTTON_POS_X, INVERT_BUTTON_POS_Y, BUTTON_SIZE_WIDTH, BUTTON_SIZE_HEIGHT, "Invert"))
		{
			editImg = ImageColorAdjuster::Invert(editImg);
			editImgOrigSize = ImageColorAdjuster::Invert(editImgOrigSize);
		}
	}
}


// Desc: Handle image filtering.
void OnImageFiltering(cv::Mat& origImg, cv::Mat& editImg, float& sigmaS, float& sigmaR)
{
	if (!origImg.empty())
	{
		cvui::text(windowFrame, FILTER_TEXT_POS_X, FILTER_TEXT_POS_Y, FILTER_TEXT);
		cvui::text(windowFrame, FILTER_SIGMAS_TEXT_POS_X, FILTER_SIGMAS_TEXT_POS_Y, FILTER_SIGMAS_TEXT);
		cvui::trackbar(windowFrame, FILTER_SIGMAS_TRACKBAR_POS_X, FILTER_SIGMAS_TRACKBAR_POS_Y, FILTER_TRACKBAR_SIZE, &sigmaS, MIN_FILTER_SIGMA_S, MAX_FILTER_SIGMA_S);
		cvui::text(windowFrame, FILTER_SIGMAR_TEXT_POS_X, FILTER_SIGMAR_TEXT_POS_Y, FILTER_SIGMAR_TEXT);
		cvui::trackbar(windowFrame, FILTER_SIGMAR_TRACKBAR_POS_X, FILTER_SIGMAR_TRACKBAR_POS_Y, FILTER_TRACKBAR_SIZE, &sigmaR, MIN_FILTER_SIGMA_R, MAX_FILTER_SIGMA_R);
		
		// If the gaussian filter button is pressed, perform Gaussian filtering.
		if (cvui::button(windowFrame, GAUSSIAN_FILTER_BUTTON_POS_X, GAUSSIAN_FILTER_BUTTON_POS_Y, BUTTON_SIZE_WIDTH, BUTTON_SIZE_HEIGHT, "Gaussian Filter"))
		{
			editImg = ImageFilter::GaussianFilter(editImg, sigmaS);
			editImgOrigSize = ImageFilter::GaussianFilter(editImgOrigSize, sigmaS);
		}
				
		// If the bilateral filter button is pressed, perform bilateral filtering.
		if (cvui::button(windowFrame, BILATERAL_FILTER_BUTTON_POS_X, BILATERAL_FILTER_BUTTON_POS_Y, BUTTON_SIZE_WIDTH, BUTTON_SIZE_HEIGHT, "Bilateral Filter"))
		{
			editImg = ImageFilter::BilateralFilter(editImg, sigmaS, sigmaR);
			editImgOrigSize = ImageFilter::BilateralFilter(editImgOrigSize, sigmaS, sigmaR);
		}

		// If the bonus button is pressed.
		if (cvui::button(windowFrame, BONUS_BUTTON_POS_X, BONUS_BUTTON_POS_Y, BUTTON_SIZE_WIDTH, BUTTON_SIZE_HEIGHT, "Sobel Filter"))
		{
			editImg = ImageFilter::SobelFilter(editImg, sigmaS, sigmaR);
			editImgOrigSize = ImageFilter::SobelFilter(editImgOrigSize, sigmaS, sigmaR);
		}
	}
}